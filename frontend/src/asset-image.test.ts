import { afterEach, describe, expect, it, vi } from "vitest";

import { setAssetAccess, signedAssetPath } from "./asset-image";
import type { HomeAssistantLike } from "./protocol";

function connected(path: string) {
  const callWS = vi.fn().mockResolvedValue({ path });
  setAssetAccess({ callWS } as unknown as HomeAssistantLike);
  return callWS;
}

afterEach(() => setAssetAccess(undefined));

describe("address of a Pack picture", () => {
  it("asks Home Assistant to sign the address of this picture only", async () => {
    const signed = "/api/locklearn/asset/pack:asset:one?authSig=x";
    const callWS = connected(signed);
    expect(await signedAssetPath("pack:asset:one")).toBe(signed);
    expect(callWS).toHaveBeenCalledWith({
      type: "auth/sign_path",
      path: "/api/locklearn/asset/pack%3Aasset%3Aone",
      expires: 300,
    });
  });

  it("shows no other address", async () => {
    connected("https://elsewhere.example/picture.svg");
    expect(await signedAssetPath("pack:asset:one")).toBeUndefined();
  });

  it("has no address before the panel is connected", async () => {
    expect(await signedAssetPath("pack:asset:one")).toBeUndefined();
  });
});
