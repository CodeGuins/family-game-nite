import { afterEach, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { POST as logResult } from "@/app/api/log-result/route";
import { POST as redeemReward } from "@/app/api/reward-redeem/route";
import { POST as toggleLegendary } from "@/app/api/legendary-toggle/route";
import { setStoreBackendForTests } from "@/lib/store";
import { buildSeedState } from "@/lib/seed";
import { POINTS } from "@/lib/constants";
import { ADMIN_PASSWORD, json, pointsOf, post, seedWithPoints, installMemoryStore } from "./helpers";

beforeEach(() => {
  process.env.ADMIN_PASSWORD = ADMIN_PASSWORD;
});

afterEach(() => {
  setStoreBackendForTests(null);
});

describe("log-result", () => {
  const baseBody = {
    categoryName: "High-Score Chase",
    gameName: "Galaga",
    tournament: false,
    winPointType: "category",
  };

  test("requires admin", async () => {
    const store = installMemoryStore();
    const res = await logResult(post({ ...baseBody, results: [{ player: "Dad", outcome: "win" }] }));
    assert.equal(res.status, 401);
    assert.equal(store.state.history.length, 0);
  });

  test("category game: win = 8, participate = 2, didn't play = nothing", async () => {
    const store = installMemoryStore(seedWithPoints({ Dad: 5, Mom: 1 }));
    const res = await logResult(
      post(
        {
          ...baseBody,
          results: [
            { player: "Dad", outcome: "win" },
            { player: "Mom", outcome: "participate" },
            { player: "Luca", outcome: "participate" },
            { player: "Bianca", outcome: "none" },
            { player: "Leo", outcome: "none" },
          ],
        },
        { admin: true },
      ),
    );
    assert.equal(res.status, 200);
    assert.deepEqual(pointsOf(store.state), { Dad: 13, Mom: 3, Luca: 2, Bianca: 0, Leo: 0 });

    const [entry] = store.state.history;
    assert.equal(entry.type, "game-result");
    assert.ok(entry.type === "game-result");
    assert.equal(entry.gameName, "Galaga");
    assert.deepEqual(entry.results, [
      { player: "Dad", outcome: "win", points: POINTS.categoryWin },
      { player: "Mom", outcome: "participate", points: POINTS.participation },
      { player: "Luca", outcome: "participate", points: POINTS.participation },
    ]);
  });

  test("versus game: win = 6", async () => {
    const store = installMemoryStore();
    await logResult(
      post(
        {
          ...baseBody,
          winPointType: "versus",
          results: [
            { player: "Luca", outcome: "win" },
            { player: "Leo", outcome: "participate" },
          ],
        },
        { admin: true },
      ),
    );
    assert.deepEqual(pointsOf(store.state), { Dad: 0, Mom: 0, Luca: 6, Bianca: 0, Leo: 2 });
  });

  test("tournament: win = 12 regardless of category type, participation still 2", async () => {
    for (const winPointType of ["category", "versus"]) {
      const store = installMemoryStore();
      await logResult(
        post(
          {
            ...baseBody,
            tournament: true,
            winPointType,
            results: [
              { player: "Bianca", outcome: "win" },
              { player: "Mom", outcome: "participate" },
            ],
          },
          { admin: true },
        ),
      );
      assert.deepEqual(pointsOf(store.state), { Dad: 0, Mom: 2, Luca: 0, Bianca: 12, Leo: 0 }, winPointType);
    }
  });

  test("history entries accumulate newest-first", async () => {
    const store = installMemoryStore();
    for (const gameName of ["Galaga", "Pac-Man"]) {
      await logResult(post({ ...baseBody, gameName, results: [{ player: "Dad", outcome: "win" }] }, { admin: true }));
    }
    assert.deepEqual(
      store.state.history.map((h) => h.type === "game-result" && h.gameName),
      ["Pac-Man", "Galaga"],
    );
    assert.equal(pointsOf(store.state).Dad, 16);
  });

  test("rejects a result where nobody played, without changing anything", async () => {
    const store = installMemoryStore();
    const { status, body } = await json(
      await logResult(post({ ...baseBody, results: [{ player: "Dad", outcome: "none" }] }, { admin: true })),
    );
    assert.equal(status, 400);
    assert.match(String(body.error), /at least one player/i);
    assert.equal(store.state.history.length, 0);
  });

  test("rejects an unknown outcome instead of scoring it as a win", async () => {
    const store = installMemoryStore();
    const res = await logResult(post({ ...baseBody, results: [{ player: "Dad", outcome: "lost" }] }, { admin: true }));
    assert.equal(res.status, 400);
    assert.deepEqual(pointsOf(store.state), pointsOf(buildSeedState()));
    assert.equal(store.state.history.length, 0);
  });

  test("rejects an unknown player instead of recording points nobody received", async () => {
    const store = installMemoryStore();
    const res = await logResult(post({ ...baseBody, results: [{ player: "Grandpa", outcome: "win" }] }, { admin: true }));
    assert.equal(res.status, 400);
    assert.equal(store.state.history.length, 0);
  });

  test("rejects the same player listed twice", async () => {
    const store = installMemoryStore();
    const res = await logResult(
      post(
        {
          ...baseBody,
          results: [
            { player: "Dad", outcome: "win" },
            { player: "Dad", outcome: "win" },
          ],
        },
        { admin: true },
      ),
    );
    assert.equal(res.status, 400);
    assert.equal(pointsOf(store.state).Dad, 0);
  });
});

describe("reward-redeem", () => {
  test("deducts the cost from a single contributor and logs it", async () => {
    const store = installMemoryStore(seedWithPoints({ Luca: 50 }));
    const res = await redeemReward(
      post({ rewardName: "Piece of candy", totalCost: 10, contributions: [{ player: "Luca", amount: 10 }] }),
    );
    assert.equal(res.status, 200);
    assert.equal(pointsOf(store.state).Luca, 40);

    const [entry] = store.state.history;
    assert.ok(entry.type === "reward-redeem");
    assert.equal(entry.rewardName, "Piece of candy");
    assert.equal(entry.totalCost, 10);
    assert.deepEqual(entry.contributions, [{ player: "Luca", amount: 10 }]);
  });

  test("splits the cost across contributors", async () => {
    const store = installMemoryStore(seedWithPoints({ Luca: 30, Bianca: 30, Leo: 5 }));
    const res = await redeemReward(
      post({
        rewardName: "Movie night (you pick the movie)",
        totalCost: 45,
        contributions: [
          { player: "Luca", amount: 25 },
          { player: "Bianca", amount: 20 },
        ],
      }),
    );
    assert.equal(res.status, 200);
    assert.deepEqual(pointsOf(store.state), { Dad: 0, Mom: 0, Luca: 5, Bianca: 10, Leo: 5 });
  });

  test("lets a contributor spend down to exactly zero", async () => {
    const store = installMemoryStore(seedWithPoints({ Mom: 8 }));
    const res = await redeemReward(
      post({ rewardName: "Pick next car song", totalCost: 8, contributions: [{ player: "Mom", amount: 8 }] }),
    );
    assert.equal(res.status, 200);
    assert.equal(pointsOf(store.state).Mom, 0);
  });

  test("rejects contributions that don't add up to the cost", async () => {
    const store = installMemoryStore(seedWithPoints({ Luca: 50 }));
    const { status, body } = await json(
      await redeemReward(post({ rewardName: "Candy", totalCost: 10, contributions: [{ player: "Luca", amount: 9 }] })),
    );
    assert.equal(status, 400);
    assert.match(String(body.error), /must add up/);
    assert.equal(pointsOf(store.state).Luca, 50);
  });

  test("rejects zero or negative contributions", async () => {
    const store = installMemoryStore(seedWithPoints({ Luca: 50, Leo: 50 }));
    const res = await redeemReward(
      post({
        rewardName: "Candy",
        totalCost: 10,
        contributions: [
          { player: "Luca", amount: 15 },
          { player: "Leo", amount: -5 },
        ],
      }),
    );
    assert.equal(res.status, 400);
    assert.deepEqual(pointsOf(store.state), pointsOf(seedWithPoints({ Luca: 50, Leo: 50 })));
  });

  test("is all-or-nothing when one contributor can't afford their share", async () => {
    const store = installMemoryStore(seedWithPoints({ Luca: 50, Leo: 3 }));
    const { status, body } = await json(
      await redeemReward(
        post({
          rewardName: "Sleepover",
          totalCost: 55,
          contributions: [
            { player: "Luca", amount: 50 },
            { player: "Leo", amount: 5 },
          ],
        }),
      ),
    );
    assert.equal(status, 400);
    assert.match(String(body.error), /Leo only has 3 points/);
    assert.deepEqual(pointsOf(store.state), pointsOf(seedWithPoints({ Luca: 50, Leo: 3 })));
    assert.equal(store.state.history.length, 0);
  });

  test("can't overdraw by listing the same player twice", async () => {
    const store = installMemoryStore(seedWithPoints({ Leo: 6 }));
    const res = await redeemReward(
      post({
        rewardName: "Candy",
        totalCost: 10,
        contributions: [
          { player: "Leo", amount: 5 },
          { player: "Leo", amount: 5 },
        ],
      }),
    );
    assert.equal(res.status, 400);
    assert.equal(pointsOf(store.state).Leo, 6);
  });

  test("rejects an unknown player", async () => {
    installMemoryStore();
    const res = await redeemReward(
      post({ rewardName: "Candy", totalCost: 10, contributions: [{ player: "Grandpa", amount: 10 }] }),
    );
    assert.equal(res.status, 400);
  });
});

describe("legendary-toggle", () => {
  const achievementId = "1cc-any-arcade";

  test("requires admin", async () => {
    const store = installMemoryStore();
    const res = await toggleLegendary(post({ achievementId, player: "Dad" }));
    assert.equal(res.status, 401);
    assert.equal(pointsOf(store.state).Dad, 0);
  });

  test("checking off awards the achievement's points and records the completion", async () => {
    const store = installMemoryStore(seedWithPoints({ Dad: 4 }));
    const res = await toggleLegendary(post({ achievementId, player: "Dad" }, { admin: true }));
    assert.equal(res.status, 200);

    const state = store.state;
    assert.equal(pointsOf(state).Dad, 4 + POINTS.legendary);
    assert.ok(state.legendaryProgress.completions[achievementId]?.Dad?.completedAt);

    const [entry] = state.history;
    assert.ok(entry.type === "legendary-complete");
    assert.equal(entry.player, "Dad");
    assert.equal(entry.points, POINTS.legendary);
    assert.equal(entry.reversed, false);
  });

  test("unchecking takes the points back and logs a reversal", async () => {
    const store = installMemoryStore(seedWithPoints({ Dad: 4 }));
    await toggleLegendary(post({ achievementId, player: "Dad" }, { admin: true }));
    await toggleLegendary(post({ achievementId, player: "Dad" }, { admin: true }));

    const state = store.state;
    assert.equal(pointsOf(state).Dad, 4);
    assert.equal(state.legendaryProgress.completions[achievementId]?.Dad, undefined);
    assert.deepEqual(
      state.history.map((h) => h.type === "legendary-complete" && h.reversed),
      [true, false],
    );
  });

  test("uses the achievement's own point value", async () => {
    const seed = buildSeedState();
    seed.legendaryProgress.achievements.push({ id: "custom", title: "Beat Contra", category: "other", points: 100 });
    const store = installMemoryStore(seed);
    await toggleLegendary(post({ achievementId: "custom", player: "Mom" }, { admin: true }));
    assert.equal(pointsOf(store.state).Mom, 100);
  });

  test("completions are tracked per player", async () => {
    const store = installMemoryStore();
    await toggleLegendary(post({ achievementId, player: "Luca" }, { admin: true }));
    await toggleLegendary(post({ achievementId, player: "Bianca" }, { admin: true }));
    await toggleLegendary(post({ achievementId, player: "Luca" }, { admin: true }));

    const state = store.state;
    assert.deepEqual(Object.keys(state.legendaryProgress.completions[achievementId] ?? {}), ["Bianca"]);
    assert.deepEqual(pointsOf(state), { Dad: 0, Mom: 0, Luca: 0, Bianca: POINTS.legendary, Leo: 0 });
  });

  test("rejects an unknown achievement or player with a 400 and a message", async () => {
    const store = installMemoryStore();
    for (const body of [
      { achievementId: "nope", player: "Dad" },
      { achievementId, player: "Grandpa" },
    ]) {
      const res = await json(await toggleLegendary(post(body, { admin: true })));
      assert.equal(res.status, 400);
      assert.equal(typeof res.body.error, "string");
    }
    assert.equal(store.state.history.length, 0);
  });
});

describe("seed state", () => {
  test("buildSeedState hands out independent copies", () => {
    const a = buildSeedState();
    a.legendaryProgress.completions["1cc-any-arcade"] = { Dad: { completedAt: "x" } };
    a.gameList[0].games.push({ name: "Leaked", winCondition: "" });
    const b = buildSeedState();
    assert.deepEqual(b.legendaryProgress.completions, {});
    assert.ok(!b.gameList[0].games.some((g) => g.name === "Leaked"));
  });
});
