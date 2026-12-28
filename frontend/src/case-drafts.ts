const SAVE_AFTER_MS = 800;

export type SaveStatus = "" | "saving" | "saved" | "failed";
type Answers = Record<string, unknown>;

export function isStale(error: unknown): boolean {
  return (error as { code?: unknown } | null)?.code === "locklearn/stale_session";
}

/** Keeps what is typed in a case, and sends it to the server a moment later. */
export class DraftKeeper {
  /** What was typed on this device, by question. */
  typed: Record<string, Answers> = {};
  status: SaveStatus = "";

  private readonly waiting = new Set<string>();
  private saves: Promise<void> = Promise.resolve();
  private timer?: ReturnType<typeof globalThis.setTimeout>;

  constructor(
    private readonly write: (key: string, answers: Answers) => Promise<void>,
    private readonly changed: () => void,
    private readonly stale: () => void,
  ) {}

  type(key: string, answers: Answers): void {
    this.typed = { ...this.typed, [key]: answers };
    this.waiting.add(key);
    this.tell("saving");
    globalThis.clearTimeout(this.timer);
    this.timer = globalThis.setTimeout(() => void this.flush(), SAVE_AFTER_MS);
  }

  /** The question was corrected: its draft is of no use. */
  forget(key: string): void {
    delete this.typed[key];
    this.waiting.delete(key);
  }

  /** Lets the drafts under way arrive, without sending the one that is being answered. */
  async before(key: string): Promise<void> {
    this.waiting.delete(key);
    await this.saves;
  }

  /** Sends what waits, one at a time: an older text never replaces a newer one. */
  async flush(): Promise<boolean> {
    globalThis.clearTimeout(this.timer);
    this.saves = this.saves.then(() => this.save());
    await this.saves;
    return this.waiting.size === 0;
  }

  private async save(): Promise<void> {
    const keys = [...this.waiting];
    this.waiting.clear();
    for (const key of keys) {
      const answers = this.typed[key];
      if (answers === undefined) continue;
      try {
        await this.write(key, answers);
      } catch (error) {
        if (isStale(error)) {
          this.stale();
          return;
        }
        // Tried again with the next key typed, or before leaving.
        this.waiting.add(key);
      }
    }
    if (keys.length > 0) this.tell(this.waiting.size === 0 ? "saved" : "failed");
  }

  private tell(status: SaveStatus): void {
    if (this.status === status) return;
    this.status = status;
    this.changed();
  }
}
