#!/usr/bin/env python3
"""
CourtSide NBA Data Ingestion Pipeline
Fetches real NBA data via nba_api and populates PostgreSQL.
"""

import sys
import time
import uuid
import traceback
import psycopg2
import psycopg2.extras
from datetime import datetime

from config import DB_CONFIG, API_DELAY, API_TIMEOUT, MAX_RETRIES

# NBA team colors (not available from nba_api)
TEAM_COLORS = {
    'ATL': ('#E03A3E', '#C1D32F'), 'BOS': ('#007A33', '#BA9653'),
    'BKN': ('#000000', '#FFFFFF'), 'CHA': ('#1D1160', '#00788C'),
    'CHI': ('#CE1141', '#000000'), 'CLE': ('#860038', '#FDBB30'),
    'DAL': ('#00538C', '#002B5E'), 'DEN': ('#0E2240', '#FEC524'),
    'DET': ('#C8102E', '#1D42BA'), 'GSW': ('#1D428A', '#FFC72C'),
    'HOU': ('#CE1141', '#000000'), 'IND': ('#002D62', '#FDBB30'),
    'LAC': ('#C8102E', '#1D428A'), 'LAL': ('#552583', '#FDB927'),
    'MEM': ('#5D76A9', '#12173F'), 'MIA': ('#98002E', '#F9A01B'),
    'MIL': ('#00471B', '#EEE1C6'), 'MIN': ('#0C2340', '#236192'),
    'NOP': ('#0C2340', '#C8102E'), 'NYK': ('#006BB6', '#F58426'),
    'OKC': ('#007AC1', '#EF6100'), 'ORL': ('#0077C0', '#C4CED4'),
    'PHI': ('#006BB6', '#ED174C'), 'PHX': ('#1D1160', '#E56020'),
    'POR': ('#E03A3E', '#000000'), 'SAC': ('#5A2D81', '#63727A'),
    'SAS': ('#C4CED4', '#000000'), 'TOR': ('#CE1141', '#000000'),
    'UTA': ('#002B5C', '#F9A01B'), 'WAS': ('#002B5C', '#E31837'),
}


def get_conn():
    return psycopg2.connect(**DB_CONFIG)


def api_call_with_retry(func, *args, **kwargs):
    """Call an nba_api endpoint with retry logic and rate limiting."""
    for attempt in range(MAX_RETRIES):
        try:
            time.sleep(API_DELAY)
            result = func(*args, timeout=API_TIMEOUT, **kwargs)
            return result
        except Exception as e:
            print(f"  Attempt {attempt+1}/{MAX_RETRIES} failed: {e}")
            if attempt < MAX_RETRIES - 1:
                time.sleep(API_DELAY * (attempt + 2))
            else:
                raise
    return None


def seed_teams(conn):
    """Seed all 30 NBA teams."""
    print("\n=== Seeding Teams ===")
    from nba_api.stats.static import teams as nba_teams

    all_teams = nba_teams.get_teams()
    print(f"Found {len(all_teams)} teams")

    cur = conn.cursor()
    for t in all_teams:
        abbr = t['abbreviation']
        colors = TEAM_COLORS.get(abbr, ('#000000', '#FFFFFF'))
        logo_url = f"https://cdn.nba.com/logos/nba/{t['id']}/global/L/logo.svg"

        # Determine conference/division
        east_teams = ['ATL','BOS','BKN','CHA','CHI','CLE','DET','IND','MIA','MIL','NYK','ORL','PHI','TOR','WAS']
        conference = 'Eastern' if abbr in east_teams else 'Western'

        division_map = {
            'ATL': 'Southeast', 'BOS': 'Atlantic', 'BKN': 'Atlantic', 'CHA': 'Southeast',
            'CHI': 'Central', 'CLE': 'Central', 'DAL': 'Southwest', 'DEN': 'Northwest',
            'DET': 'Central', 'GSW': 'Pacific', 'HOU': 'Southwest', 'IND': 'Central',
            'LAC': 'Pacific', 'LAL': 'Pacific', 'MEM': 'Southwest', 'MIA': 'Southeast',
            'MIL': 'Central', 'MIN': 'Northwest', 'NOP': 'Southwest', 'NYK': 'Atlantic',
            'OKC': 'Northwest', 'ORL': 'Southeast', 'PHI': 'Atlantic', 'PHX': 'Pacific',
            'POR': 'Northwest', 'SAC': 'Pacific', 'SAS': 'Southwest', 'TOR': 'Atlantic',
            'UTA': 'Northwest', 'WAS': 'Southeast',
        }
        division = division_map.get(abbr, 'Unknown')

        cur.execute("""
            INSERT INTO teams (id, nba_id, name, abbreviation, city, primary_color, secondary_color,
                             logo_url, conference, division, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
            ON CONFLICT (nba_id) DO UPDATE SET
                name = EXCLUDED.name, abbreviation = EXCLUDED.abbreviation,
                city = EXCLUDED.city, primary_color = EXCLUDED.primary_color,
                secondary_color = EXCLUDED.secondary_color, logo_url = EXCLUDED.logo_url,
                conference = EXCLUDED.conference, division = EXCLUDED.division,
                updated_at = NOW()
        """, (str(uuid.uuid4()), t['id'], t['nickname'], abbr, t['city'],
              colors[0], colors[1], logo_url, conference, division))

    conn.commit()
    cur.close()
    print(f"Seeded {len(all_teams)} teams")


def get_team_id_map(conn):
    """Get mapping of NBA team abbreviation -> database UUID."""
    cur = conn.cursor()
    cur.execute("SELECT abbreviation, id FROM teams")
    mapping = {row[0]: row[1] for row in cur.fetchall()}
    cur.close()
    return mapping


def get_team_nba_id_map(conn):
    """Get mapping of NBA team ID -> database UUID."""
    cur = conn.cursor()
    cur.execute("SELECT nba_id, id FROM teams")
    mapping = {row[0]: row[1] for row in cur.fetchall()}
    cur.close()
    return mapping


def seed_players(conn, active_only=True, limit=None):
    """Seed players with bio info from nba_api."""
    print("\n=== Seeding Players ===")
    from nba_api.stats.static import players as nba_players
    from nba_api.stats.endpoints import CommonPlayerInfo

    all_players = nba_players.get_players()
    if active_only:
        all_players = [p for p in all_players if p['is_active']]
    if limit:
        all_players = all_players[:limit]

    print(f"Processing {len(all_players)} players...")
    team_nba_map = get_team_nba_id_map(conn)
    cur = conn.cursor()
    count = 0

    for i, p in enumerate(all_players):
        nba_id = p['id']
        print(f"  [{i+1}/{len(all_players)}] {p['full_name']}...", end=' ')

        try:
            info = api_call_with_retry(CommonPlayerInfo, player_id=nba_id)
            data = info.get_dict()
            headers = data['resultSets'][0]['headers']
            row = data['resultSets'][0]['rowSet'][0] if data['resultSets'][0]['rowSet'] else None

            if not row:
                print("no data")
                continue

            def get_val(name):
                try:
                    idx = headers.index(name)
                    return row[idx]
                except (ValueError, IndexError):
                    return None

            # Parse height "6-9" -> inches
            height_str = get_val('HEIGHT')
            height_inches = None
            if height_str and '-' in str(height_str):
                parts = str(height_str).split('-')
                height_inches = int(parts[0]) * 12 + int(parts[1])

            weight = get_val('WEIGHT')
            weight_lbs = int(weight) if weight else None

            birth_date = get_val('BIRTHDATE')
            birth_dt = None
            if birth_date:
                try:
                    birth_dt = datetime.strptime(str(birth_date)[:10], '%Y-%m-%d')
                except:
                    pass

            draft_year = get_val('DRAFT_YEAR')
            draft_round = get_val('DRAFT_ROUND')
            draft_pick = get_val('DRAFT_NUMBER')

            # Handle undrafted
            if draft_year and str(draft_year) == 'Undrafted':
                draft_year = None
                draft_round = None
                draft_pick = None
            else:
                draft_year = int(draft_year) if draft_year else None
                draft_round = int(draft_round) if draft_round and str(draft_round).isdigit() else None
                draft_pick = int(draft_pick) if draft_pick and str(draft_pick).isdigit() else None

            team_nba_id = get_val('TEAM_ID')
            team_id = team_nba_map.get(team_nba_id) if team_nba_id else None

            position = get_val('POSITION')
            is_active = p['is_active']
            headshot_url = f"https://cdn.nba.com/headshots/nba/latest/1040x760/{nba_id}.png"

            cur.execute("""
                INSERT INTO players (id, nba_id, first_name, last_name, position, height_inches,
                    weight_lbs, birth_date, draft_year, draft_round, draft_pick, is_active,
                    headshot_url, team_id, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
                ON CONFLICT (nba_id) DO UPDATE SET
                    first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name,
                    position = EXCLUDED.position, height_inches = EXCLUDED.height_inches,
                    weight_lbs = EXCLUDED.weight_lbs, birth_date = EXCLUDED.birth_date,
                    draft_year = EXCLUDED.draft_year, draft_round = EXCLUDED.draft_round,
                    draft_pick = EXCLUDED.draft_pick, is_active = EXCLUDED.is_active,
                    headshot_url = EXCLUDED.headshot_url, team_id = EXCLUDED.team_id,
                    updated_at = NOW()
            """, (str(uuid.uuid4()), nba_id, p['first_name'], p['last_name'], position,
                  height_inches, weight_lbs, birth_dt, draft_year, draft_round, draft_pick,
                  is_active, headshot_url, team_id))

            count += 1
            if count % 10 == 0:
                conn.commit()
            print("OK")

        except Exception as e:
            print(f"ERROR: {e}")
            continue

    conn.commit()
    cur.close()
    print(f"Seeded {count} players")


def seed_season_stats(conn, limit=None):
    """Fetch career stats for all players in the DB."""
    print("\n=== Seeding Season Stats ===")
    from nba_api.stats.endpoints import PlayerCareerStats

    cur = conn.cursor()
    cur.execute("SELECT id, nba_id, first_name, last_name FROM players ORDER BY last_name")
    players = cur.fetchall()

    if limit:
        players = players[:limit]

    team_nba_map = get_team_nba_id_map(conn)
    team_abbr_map = get_team_id_map(conn)
    count = 0

    for i, (player_id, nba_id, first_name, last_name) in enumerate(players):
        print(f"  [{i+1}/{len(players)}] {first_name} {last_name}...", end=' ')

        try:
            career = api_call_with_retry(PlayerCareerStats, player_id=nba_id, per_mode36='PerGame')
            data = career.get_dict()

            for result_set in data['resultSets']:
                set_name = result_set['name']
                if set_name not in ('SeasonTotalsRegularSeason', 'SeasonTotalsPostSeason'):
                    continue

                is_playoff = set_name == 'SeasonTotalsPostSeason'
                headers = result_set['headers']

                for row in result_set['rowSet']:
                    def get_val(name):
                        try:
                            idx = headers.index(name)
                            return row[idx]
                        except (ValueError, IndexError):
                            return None

                    season = get_val('SEASON_ID')
                    if not season:
                        continue

                    team_abbr = get_val('TEAM_ABBREVIATION')
                    team_id = team_abbr_map.get(team_abbr)

                    gp = get_val('GP') or 0
                    if gp == 0:
                        continue

                    cur.execute("""
                        INSERT INTO season_stats (id, player_id, season, team_id, games_played,
                            games_started, minutes_per_game, pts_per_game, reb_per_game,
                            ast_per_game, stl_per_game, blk_per_game, fg_pct, three_pct,
                            ft_pct, turnovers_per_game, plus_minus, is_playoff, created_at, updated_at)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
                        ON CONFLICT (player_id, season, team_id, is_playoff) DO UPDATE SET
                            games_played = EXCLUDED.games_played,
                            games_started = EXCLUDED.games_started,
                            minutes_per_game = EXCLUDED.minutes_per_game,
                            pts_per_game = EXCLUDED.pts_per_game,
                            reb_per_game = EXCLUDED.reb_per_game,
                            ast_per_game = EXCLUDED.ast_per_game,
                            stl_per_game = EXCLUDED.stl_per_game,
                            blk_per_game = EXCLUDED.blk_per_game,
                            fg_pct = EXCLUDED.fg_pct,
                            three_pct = EXCLUDED.three_pct,
                            ft_pct = EXCLUDED.ft_pct,
                            turnovers_per_game = EXCLUDED.turnovers_per_game,
                            updated_at = NOW()
                    """, (
                        str(uuid.uuid4()), player_id, season, team_id,
                        gp,
                        get_val('GS') or 0,
                        round(float(get_val('MIN') or 0), 1),
                        round(float(get_val('PTS') or 0), 1),
                        round(float(get_val('REB') or 0), 1),
                        round(float(get_val('AST') or 0), 1),
                        round(float(get_val('STL') or 0), 1),
                        round(float(get_val('BLK') or 0), 1),
                        round(float(get_val('FG_PCT') or 0), 3) if get_val('FG_PCT') else None,
                        round(float(get_val('FG3_PCT') or 0), 3) if get_val('FG3_PCT') else None,
                        round(float(get_val('FT_PCT') or 0), 3) if get_val('FT_PCT') else None,
                        round(float(get_val('TOV') or 0), 1),
                        None,  # plus_minus not in career stats
                        is_playoff,
                    ))
                    count += 1

            conn.commit()
            print("OK")

        except Exception as e:
            print(f"ERROR: {e}")
            conn.rollback()
            continue

    cur.close()
    print(f"Seeded {count} season stat records")


def compute_streaks(conn):
    """Compute streaks from game_logs table."""
    print("\n=== Computing Streaks ===")
    cur = conn.cursor()

    # Clear existing streaks
    cur.execute("DELETE FROM streaks")

    # Get all players with game logs
    cur.execute("""
        SELECT DISTINCT gl.player_id, p.first_name, p.last_name
        FROM game_logs gl JOIN players p ON gl.player_id = p.id
        ORDER BY p.last_name
    """)
    players = cur.fetchall()

    streak_defs = {
        'consecutive_20pt': lambda r: r[3] >= 20,           # pts >= 20
        'consecutive_double_double': lambda r: sum([
            r[3] >= 10, r[4] >= 10, r[5] >= 10              # pts, reb, ast
        ]) >= 2,
        'consecutive_5ast': lambda r: r[5] >= 5,             # ast >= 5
        'consecutive_3pm': lambda r: r[8] >= 1,              # tpm >= 1
    }

    total = 0
    for player_id, first_name, last_name in players:
        cur.execute("""
            SELECT id, game_date, minutes, pts, reb, ast, stl, blk, tpm
            FROM game_logs WHERE player_id = %s ORDER BY game_date ASC
        """, (player_id,))
        games = cur.fetchall()

        for streak_type, check_fn in streak_defs.items():
            current_count = 0
            start_date = None
            best_count = 0
            best_start = None
            best_end = None

            for game in games:
                if check_fn(game):
                    if current_count == 0:
                        start_date = game[1]
                    current_count += 1
                else:
                    if current_count >= 3:
                        if current_count > best_count:
                            best_count = current_count
                            best_start = start_date
                            best_end = game[1]
                        cur.execute("""
                            INSERT INTO streaks (id, player_id, streak_type, streak_count,
                                start_date, end_date, is_active, created_at, updated_at)
                            VALUES (%s, %s, %s, %s, %s, %s, false, NOW(), NOW())
                        """, (str(uuid.uuid4()), player_id, streak_type, current_count,
                              start_date, game[1]))
                        total += 1
                    current_count = 0
                    start_date = None

            # Check if streak is still active (extends to last game)
            if current_count >= 3:
                cur.execute("""
                    INSERT INTO streaks (id, player_id, streak_type, streak_count,
                        start_date, end_date, is_active, created_at, updated_at)
                    VALUES (%s, %s, %s, %s, %s, NULL, true, NOW(), NOW())
                """, (str(uuid.uuid4()), player_id, streak_type, current_count, start_date))
                total += 1

    conn.commit()
    cur.close()
    print(f"Computed {total} streaks")


def seed_game_logs(conn, season='2025-26', limit=None):
    """Fetch current season game logs for players in DB."""
    print(f"\n=== Seeding Game Logs ({season}) ===")
    from nba_api.stats.endpoints import PlayerGameLog

    cur = conn.cursor()
    cur.execute("SELECT id, nba_id, first_name, last_name FROM players WHERE is_active = true ORDER BY last_name")
    players = cur.fetchall()
    if limit:
        players = players[:limit]

    team_abbr_map = get_team_id_map(conn)
    count = 0

    for i, (player_id, nba_id, first_name, last_name) in enumerate(players):
        print(f"  [{i+1}/{len(players)}] {first_name} {last_name}...", end=' ')

        try:
            log = api_call_with_retry(PlayerGameLog, player_id=nba_id, season=season)
            data = log.get_dict()
            headers = data['resultSets'][0]['headers']
            rows = data['resultSets'][0]['rowSet']

            for row in rows:
                def get_val(name):
                    try:
                        idx = headers.index(name)
                        return row[idx]
                    except (ValueError, IndexError):
                        return None

                game_id_val = get_val('Game_ID')
                if not game_id_val:
                    continue

                matchup = get_val('MATCHUP') or ''
                # Parse opponent from matchup like "LAL vs. BOS" or "LAL @ BOS"
                opp_abbr = None
                if 'vs.' in matchup:
                    opp_abbr = matchup.split('vs.')[-1].strip()
                elif '@' in matchup:
                    opp_abbr = matchup.split('@')[-1].strip()
                opp_team_id = team_abbr_map.get(opp_abbr)

                game_date_str = get_val('GAME_DATE')
                try:
                    game_date = datetime.strptime(game_date_str, '%b %d, %Y') if game_date_str else None
                except:
                    try:
                        game_date = datetime.strptime(str(game_date_str)[:10], '%Y-%m-%d')
                    except:
                        game_date = None

                if not game_date:
                    continue

                mins = get_val('MIN')
                if mins is None:
                    continue
                # MIN can be "35:20" or just 35
                if isinstance(mins, str) and ':' in mins:
                    mins = int(mins.split(':')[0])
                else:
                    mins = int(float(mins)) if mins else 0

                cur.execute("""
                    INSERT INTO game_logs (id, player_id, game_id, game_date, opponent_team_id,
                        minutes, pts, reb, ast, stl, blk, fgm, fga, tpm, tpa, ftm, fta,
                        plus_minus, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
                    ON CONFLICT (player_id, game_id) DO NOTHING
                """, (
                    str(uuid.uuid4()), player_id, str(game_id_val), game_date, opp_team_id,
                    mins,
                    int(get_val('PTS') or 0), int(get_val('REB') or 0),
                    int(get_val('AST') or 0), int(get_val('STL') or 0),
                    int(get_val('BLK') or 0),
                    int(get_val('FGM') or 0), int(get_val('FGA') or 0),
                    int(get_val('FG3M') or 0), int(get_val('FG3A') or 0),
                    int(get_val('FTM') or 0), int(get_val('FTA') or 0),
                    int(get_val('PLUS_MINUS') or 0) if get_val('PLUS_MINUS') is not None else None,
                ))
                count += 1

            conn.commit()
            print(f"{len(rows)} games")

        except Exception as e:
            print(f"ERROR: {e}")
            conn.rollback()
            continue

    cur.close()
    print(f"Seeded {count} game log entries")


def main():
    import argparse
    parser = argparse.ArgumentParser(description='CourtSide NBA Data Ingestion')
    parser.add_argument('--full', action='store_true', help='Full seed (teams + players + stats + game logs + streaks)')
    parser.add_argument('--teams', action='store_true', help='Seed teams only')
    parser.add_argument('--players', action='store_true', help='Seed players only')
    parser.add_argument('--stats', action='store_true', help='Seed season stats only')
    parser.add_argument('--gamelogs', action='store_true', help='Seed game logs only')
    parser.add_argument('--streaks', action='store_true', help='Compute streaks only')
    parser.add_argument('--limit', type=int, help='Limit number of players to process')
    parser.add_argument('--quick', action='store_true', help='Quick seed: teams + 30 players + stats + game logs + streaks')
    args = parser.parse_args()

    conn = get_conn()
    start_time = time.time()

    try:
        if args.full or args.teams:
            seed_teams(conn)

        if args.full or args.players:
            seed_players(conn, active_only=True, limit=args.limit)

        if args.full or args.stats:
            seed_season_stats(conn, limit=args.limit)

        if args.full or args.gamelogs:
            seed_game_logs(conn, limit=args.limit)

        if args.full or args.streaks:
            compute_streaks(conn)

        if args.quick:
            seed_teams(conn)
            seed_players(conn, active_only=True, limit=30)
            seed_season_stats(conn, limit=30)
            seed_game_logs(conn, limit=30)
            compute_streaks(conn)

        if not any([args.full, args.teams, args.players, args.stats, args.gamelogs, args.streaks, args.quick]):
            print("No action specified. Use --full, --quick, or individual flags.")
            print("  --quick   : Quick seed (30 players, ~5 min)")
            print("  --full    : Full seed (all active players, ~30 min)")
            parser.print_help()

    except Exception as e:
        print(f"\nFATAL ERROR: {e}")
        traceback.print_exc()
    finally:
        conn.close()

    elapsed = time.time() - start_time
    print(f"\nDone in {elapsed:.1f}s")


if __name__ == '__main__':
    main()
