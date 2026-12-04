#!/bin/sh
# builds contact sheets from shots/final into docs/
cd "$(dirname "$0")/../shots/final" || exit 1
mkdir -p ../../docs
S=260
ffmpeg -y -loglevel error -i pack_0_ball.png -i pack_1_crack.png -i pack_2_upgrade.png -i pack_3_hot.png -i pack_4_tunnel.png -i pack_5_march.png -i pack_6_arrive.png -i pack_7_card.png -filter_complex "[0]scale=$S:-1[a];[1]scale=$S:-1[b];[2]scale=$S:-1[c];[3]scale=$S:-1[d];[4]scale=$S:-1[e];[5]scale=$S:-1[f];[6]scale=$S:-1[g];[7]scale=$S:-1[h];[a][b][c][d]hstack=4[r1];[e][f][g][h]hstack=4[r2];[r1][r2]vstack=2" ../../docs/pack-opening.png
ffmpeg -y -loglevel error -i leg_hero.png -i pack_7_card.png -filter_complex "[0]scale=330:-1[a];[1]scale=330:-1[b];[a][b]hstack=2" ../../docs/walkouts.png
ffmpeg -y -loglevel error -i town_early.png -i town_late.png -i town_late2.png -filter_complex "[0]scale=330:-1[a];[1]scale=330:-1[b];[2]scale=330:-1[c];[a][b][c]hstack=3" ../../docs/town-growth.png
ffmpeg -y -loglevel error -i fb_1_precall.png -i fb_2_pass_targets.png -i fb_3_after_catch.png -i fb_4_defcall.png -i fb_5_defense.png -i fb_6_fieldgoal.png -i fb_7_decree.png -i fb_8_result.png -filter_complex "[0]scale=$S:-1[a];[1]scale=$S:-1[b];[2]scale=$S:-1[c];[3]scale=$S:-1[d];[4]scale=$S:-1[e];[5]scale=$S:-1[f];[6]scale=$S:-1[g];[7]scale=$S:-1[h];[a][b][c][d]hstack=4[r1];[e][f][g][h]hstack=4[r2];[r1][r2]vstack=2" ../../docs/football.png
ffmpeg -y -loglevel error -i title.png -i ui_team.png -i ui_roster.png -i ui_char.png -i ui_packs.png -i ui_league.png -i ui_store.png -i settings.png -filter_complex "[0]scale=$S:-1[a];[1]scale=$S:-1[b];[2]scale=$S:-1[c];[3]scale=$S:-1[d];[4]scale=$S:-1[e];[5]scale=$S:-1[f];[6]scale=$S:-1[g];[7]scale=$S:-1[h];[a][b][c][d]hstack=4[r1];[e][f][g][h]hstack=4[r2];[r1][r2]vstack=2" ../../docs/screens.png
ls -la ../../docs
