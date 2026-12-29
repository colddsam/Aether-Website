"use client";

import { useState } from "react";
import { CodeBlock } from "./CodeBlock";
import { SourceBadgeLink } from "./SourceBadgeLink";

const BUNDLED_SCRIPTS = [
  {
    id: "player",
    file: "Player.rhai",
    sourcePath: "examples/scripts/Player.rhai",
    entityRole: "Kinematic character movement, jump synth, coin scoring & sphere burst",
    hooksUsed: ["on_fixed_update(dt)", "on_collision_enter(hit)"],
    code: `// Walk with W, A, S and D or the arrow keys, jump with Space.
let speed = 5.0;
let jump = 5.5;
let score = 0;

fn on_fixed_update(dt) {
    let go = vec3(input.axis("horizontal"), 0, -input.axis("vertical"));
    let velocity = go.normalize() * this.speed;
    if input.is_key_down("space") && entity.is_grounded() {
        velocity.y = this.jump;
        audio.play_synth("jump", entity.get_position());
    }
    entity.walk(velocity);
    if entity.get_position().y < -10.0 {
        log.info("Fell off. Back to the start!");
        entity.set_position(vec3(0, 1, 5));
    }
}

fn on_collision_enter(hit) {
    if hit.other.exists() && hit.other.name.starts_with("Coin") {
        this.score += 1;
        audio.play_synth("pickup", hit.point);
        scene.despawn(hit.other);
        log.info(\`Coin \${this.score} of 5\`);
        if this.score == 5 {
            log.info("All coins found!");
            for i in 0..20 {
                scene.spawn(#{ mesh: "sphere", scale: 0.3, body: #{ restitution: 0.7 },
                    position: vec3(random(-3, 3), random(5, 9), random(-3, 3)),
                    color: vec3(random(0.2, 1), random(0.2, 1), random(0.2, 1)) });
            }
        }
    }
}`,
  },
  {
    id: "camera",
    file: "Camera.rhai",
    sourcePath: "examples/scripts/Camera.rhai",
    entityRole: "Smooth third-person camera follow using scene.find, lerp, and look_at",
    hooksUsed: ["on_fixed_update(dt)"],
    code: `// Follows the player from behind and above.
let offset = vec3(0, 5, 8);

fn on_fixed_update(dt) {
    let player = scene.find("Player");
    if player == () { return; }
    let target = player.get_position() + this.offset;
    entity.set_position(lerp(entity.get_position(), target, 0.1));
    entity.look_at(player.get_position() + vec3(0, 0.5, 0));
}`,
  },
  {
    id: "coin",
    file: "Coin.rhai",
    sourcePath: "examples/scripts/Coin.rhai",
    entityRole: "Per-entity state variable (`this.angle`) updated at fixed 60 Hz tick",
    hooksUsed: ["on_fixed_update(dt)"],
    code: `let angle = 0.0;

fn on_fixed_update(dt) {
    this.angle = (this.angle + 120.0 * dt) % 360.0;
    entity.set_rotation(vec3(90, this.angle, 0));
}`,
  },
] as const;

export function RhaiScriptPlayground() {
  const [selectedId, setSelectedId] = useState<string>("player");
  const active =
    BUNDLED_SCRIPTS.find((s) => s.id === selectedId) ?? BUNDLED_SCRIPTS[0];

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-3">
        <div className="font-display text-sm font-semibold text-ink">
          Bundled Coin Hunt Entity Scripts (Live Hot-Reload Showcase)
        </div>
        <div
          role="tablist"
          aria-label="Bundled Coin Hunt Rhai scripts"
          className="flex flex-wrap gap-1.5"
        >
          {BUNDLED_SCRIPTS.map((script) => {
            const isSel = script.id === active.id;
            return (
              <button
                key={script.id}
                type="button"
                role="tab"
                aria-selected={isSel}
                onClick={() => setSelectedId(script.id)}
                className={`rounded px-3 py-1 font-mono text-xs transition-colors ${
                  isSel
                    ? "bg-accent font-semibold text-accent-ink"
                    : "border border-line bg-surface text-ink-secondary hover:text-ink"
                }`}
              >
                {script.file}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-ink-secondary">
            <strong className="text-ink">Role:</strong> {active.entityRole}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {active.hooksUsed.map((hook) => (
              <span
                key={hook}
                className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-accent"
              >
                {hook}
              </span>
            ))}
            <SourceBadgeLink
              label={active.sourcePath}
              path={active.sourcePath}
            />
          </div>
        </div>

        <CodeBlock
          title={active.sourcePath}
          language="rust"
          code={active.code}
        />
      </div>
    </div>
  );
}
