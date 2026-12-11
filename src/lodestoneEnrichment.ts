import type { Listing } from "./types";
import {
  buildLodestoneSearchUrl,
  fetchAchievementDetailsByCategory,
  fetchTopCharacterResult,
  getAchievementCategoryId
} from "@piyoraik/ffxiv-lodestone-character-lookup";

const LODESTONE_BASE_URL = "https://jp.finalfantasyxiv.com";

function buildRaidsAchievementUrl(characterUrl: string): string | undefined {
  const categoryId = getAchievementCategoryId("raids");
  const match = characterUrl.match(/\/lodestone\/character\/(\d+)\//);
  const characterId = match?.[1];
  if (!categoryId || !characterId) return undefined;
  return new URL(
    `/lodestone/character/${characterId}/achievement/category/${categoryId}/#anchor_achievement`,
    LODESTONE_BASE_URL
  ).toString();
}

type CacheEntry = {
  searchUrl: string;
  characterUrl?: string;
  achievementUrl?: string;
  ultimateStatus?: "ok" | "private_or_unavailable" | "error";
  ultimateClears?: string[];
};

export type LodestoneEnrichmentCache = Map<string, CacheEntry>;

/**
 * `募集者: キャラクター名 @ サーバー名` 形式の文字列から、名前/ワールドを取り出します。
 */
function parseCreatorLabel(creator: string): { name: string; world: string } | undefined {
  const raw = creator.trim();
  if (!raw) return undefined;
  const at = raw.lastIndexOf("@");
  if (at === -1) return undefined;
  const name = raw.slice(0, at).trim();
  const world = raw.slice(at + 1).trim();
  if (!name || !world) return undefined;
  return { name, world };
}

/**
 * Lodestone補完（検索URL/キャラクターURL/アチーブ取得）用のキャッシュを作成します。
 *
 * 同一募集者が複数回出てくるケースがあるため、1実行内で使い回します。
 */
export function createLodestoneEnrichmentCache(): LodestoneEnrichmentCache {
  return new Map<string, CacheEntry>();
}

/**
 * 募集者情報（`Name @ World`）から Lodestone の検索URL/キャラクターURL/アチーブ達成状況を補完します。
 *
 * 検索の結果、先頭にヒットしたURLが取得できない場合でも、検索URLはセットします。
 */
export async function enrichListingWithLodestone(
  listing: Listing,
  cache: LodestoneEnrichmentCache
): Promise<Listing> {
  const creator = listing.creator?.trim();
  if (!creator) return listing;

  const cached = cache.get(creator);
  if (cached) {
    return {
      ...listing,
      creatorLodestoneSearchUrl: cached.searchUrl,
      creatorLodestoneUrl: cached.characterUrl,
      creatorAchievementUrl: cached.achievementUrl,
      creatorUltimateClears: cached.ultimateClears,
      creatorUltimateClearsStatus: cached.ultimateStatus
    };
  }

  const parsed = parseCreatorLabel(creator);
  if (!parsed) return listing;

  const searchUrl = buildLodestoneSearchUrl({ name: parsed.name, world: parsed.world });
  let characterUrl: string | undefined;
  let achievementUrl: string | undefined;
  let ultimateStatus: "ok" | "private_or_unavailable" | "error" | undefined;
  let ultimateClears: string[] | undefined;

  try {
    const searchResult = await fetchTopCharacterResult(searchUrl);
    if (searchResult.status === "ok" && searchResult.characterUrl) {
      characterUrl = searchResult.characterUrl;
    }
  } catch {
    // 失敗しても後続処理は継続する
    characterUrl = undefined;
  }

  if (characterUrl) {
    achievementUrl = buildRaidsAchievementUrl(characterUrl);
    try {
      const result = await fetchAchievementDetailsByCategory(characterUrl, "raids", {
        includeRequirements: false
      });
      if (result.status === "ok") {
        ultimateStatus = "ok";
        const entries = result.achievements.raids ?? [];
        ultimateClears = entries.filter((entry) => Boolean(entry.date)).map((entry) => entry.name);
      } else if (result.status === "private") {
        ultimateStatus = "private_or_unavailable";
        ultimateClears = [];
      } else {
        ultimateStatus = "error";
        ultimateClears = undefined;
      }
    } catch {
      ultimateStatus = "error";
      ultimateClears = undefined;
    }
  }

  cache.set(creator, { searchUrl, characterUrl, achievementUrl, ultimateStatus, ultimateClears });
  return {
    ...listing,
    creatorLodestoneSearchUrl: searchUrl,
    creatorLodestoneUrl: characterUrl,
    creatorAchievementUrl: achievementUrl,
    creatorUltimateClears: ultimateClears,
    creatorUltimateClearsStatus: ultimateStatus
  };
}
