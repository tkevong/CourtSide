-- CreateTable
CREATE TABLE "teams" (
    "id" TEXT NOT NULL,
    "nba_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "abbreviation" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "primary_color" TEXT,
    "secondary_color" TEXT,
    "logo_url" TEXT,
    "conference" TEXT NOT NULL,
    "division" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "players" (
    "id" TEXT NOT NULL,
    "nba_id" INTEGER NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "position" TEXT,
    "height_inches" INTEGER,
    "weight_lbs" INTEGER,
    "birth_date" TIMESTAMP(3),
    "draft_year" INTEGER,
    "draft_round" INTEGER,
    "draft_pick" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "headshot_url" TEXT,
    "team_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "season_stats" (
    "id" TEXT NOT NULL,
    "player_id" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "team_id" TEXT,
    "games_played" INTEGER NOT NULL,
    "games_started" INTEGER NOT NULL DEFAULT 0,
    "minutes_per_game" DOUBLE PRECISION NOT NULL,
    "pts_per_game" DOUBLE PRECISION NOT NULL,
    "reb_per_game" DOUBLE PRECISION NOT NULL,
    "ast_per_game" DOUBLE PRECISION NOT NULL,
    "stl_per_game" DOUBLE PRECISION NOT NULL,
    "blk_per_game" DOUBLE PRECISION NOT NULL,
    "fg_pct" DOUBLE PRECISION,
    "three_pct" DOUBLE PRECISION,
    "ft_pct" DOUBLE PRECISION,
    "turnovers_per_game" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "plus_minus" DOUBLE PRECISION,
    "per" DOUBLE PRECISION,
    "is_playoff" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "season_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_logs" (
    "id" TEXT NOT NULL,
    "player_id" TEXT NOT NULL,
    "game_id" TEXT NOT NULL,
    "game_date" TIMESTAMP(3) NOT NULL,
    "opponent_team_id" TEXT,
    "minutes" INTEGER NOT NULL,
    "pts" INTEGER NOT NULL,
    "reb" INTEGER NOT NULL,
    "ast" INTEGER NOT NULL,
    "stl" INTEGER NOT NULL,
    "blk" INTEGER NOT NULL,
    "fgm" INTEGER NOT NULL,
    "fga" INTEGER NOT NULL,
    "tpm" INTEGER NOT NULL,
    "tpa" INTEGER NOT NULL,
    "ftm" INTEGER NOT NULL,
    "fta" INTEGER NOT NULL,
    "plus_minus" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "game_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "streaks" (
    "id" TEXT NOT NULL,
    "player_id" TEXT NOT NULL,
    "streak_type" TEXT NOT NULL,
    "streak_count" INTEGER NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "streaks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "games" (
    "id" TEXT NOT NULL,
    "nba_id" TEXT NOT NULL,
    "game_date" TIMESTAMP(3) NOT NULL,
    "home_team_id" TEXT NOT NULL,
    "away_team_id" TEXT NOT NULL,
    "home_score" INTEGER NOT NULL DEFAULT 0,
    "away_score" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'scheduled',
    "season" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "games_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "teams_nba_id_key" ON "teams"("nba_id");

-- CreateIndex
CREATE UNIQUE INDEX "teams_abbreviation_key" ON "teams"("abbreviation");

-- CreateIndex
CREATE UNIQUE INDEX "players_nba_id_key" ON "players"("nba_id");

-- CreateIndex
CREATE INDEX "players_last_name_first_name_idx" ON "players"("last_name", "first_name");

-- CreateIndex
CREATE INDEX "players_is_active_idx" ON "players"("is_active");

-- CreateIndex
CREATE INDEX "season_stats_season_idx" ON "season_stats"("season");

-- CreateIndex
CREATE INDEX "season_stats_pts_per_game_idx" ON "season_stats"("pts_per_game");

-- CreateIndex
CREATE INDEX "season_stats_reb_per_game_idx" ON "season_stats"("reb_per_game");

-- CreateIndex
CREATE INDEX "season_stats_ast_per_game_idx" ON "season_stats"("ast_per_game");

-- CreateIndex
CREATE UNIQUE INDEX "season_stats_player_id_season_team_id_is_playoff_key" ON "season_stats"("player_id", "season", "team_id", "is_playoff");

-- CreateIndex
CREATE INDEX "game_logs_game_date_idx" ON "game_logs"("game_date");

-- CreateIndex
CREATE INDEX "game_logs_player_id_game_date_idx" ON "game_logs"("player_id", "game_date");

-- CreateIndex
CREATE UNIQUE INDEX "game_logs_player_id_game_id_key" ON "game_logs"("player_id", "game_id");

-- CreateIndex
CREATE INDEX "streaks_streak_type_streak_count_idx" ON "streaks"("streak_type", "streak_count" DESC);

-- CreateIndex
CREATE INDEX "streaks_is_active_idx" ON "streaks"("is_active");

-- CreateIndex
CREATE INDEX "streaks_player_id_idx" ON "streaks"("player_id");

-- CreateIndex
CREATE UNIQUE INDEX "games_nba_id_key" ON "games"("nba_id");

-- CreateIndex
CREATE INDEX "games_game_date_idx" ON "games"("game_date");

-- CreateIndex
CREATE INDEX "games_season_idx" ON "games"("season");

-- AddForeignKey
ALTER TABLE "players" ADD CONSTRAINT "players_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "season_stats" ADD CONSTRAINT "season_stats_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "players"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "season_stats" ADD CONSTRAINT "season_stats_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_logs" ADD CONSTRAINT "game_logs_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "players"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_logs" ADD CONSTRAINT "game_logs_opponent_team_id_fkey" FOREIGN KEY ("opponent_team_id") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "streaks" ADD CONSTRAINT "streaks_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "players"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "games" ADD CONSTRAINT "games_home_team_id_fkey" FOREIGN KEY ("home_team_id") REFERENCES "teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "games" ADD CONSTRAINT "games_away_team_id_fkey" FOREIGN KEY ("away_team_id") REFERENCES "teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
