/**
 * Shared bench/snapshot fixture: a realistic replay transcript built the way
 * pi replays sessions (appending assistant/tool turns), used by both the
 * microbenchmarks and the golden-output snapshot so the measured shape is the
 * verified shape.
 */

export function makeSnapshotTranscript(turns: number): Record<string, unknown> {
  const messages: unknown[] = [
    { role: "system", content: "You are a coding agent. ".repeat(200) },
  ];
  for (let turn = 0; turn < turns; turn += 1) {
    messages.push({
      role: "user",
      content: `Look at the code in src/core module ${turn} and run the tests.`,
    });
    messages.push({
      role: "assistant",
      content: [{ type: "text", text: `Reading the files for step ${turn}.` }],
      reasoning_content: "I should read the files first.",
      tool_calls: [
        {
          id: `call_read_${turn}_0`,
          type: "function",
          function: {
            name: "read",
            arguments: JSON.stringify({ path: `src/core/mod${turn}.ts` }),
          },
        },
      ],
    });
    messages.push({
      role: "tool",
      tool_call_id: `call_read_${turn}_0`,
      content:
        `export function mod${turn}(): number { return ${turn}; }\n`.repeat(40),
    });
    messages.push({
      role: "assistant",
      content: [{ type: "text", text: `The module exports mod${turn}.` }],
    });
  }
  return {
    model: "glm5.3",
    stream: true,
    messages,
    tools: [
      {
        type: "function",
        function: {
          name: "read",
          description: "Read a file".repeat(25),
          parameters: {
            type: "object",
            properties: { path: { type: "string" } },
            required: ["path"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "bash",
          description: "Run a command".repeat(25),
          parameters: {
            type: "object",
            properties: { command: { type: "string" } },
          },
        },
      },
    ],
    max_tokens: 16_000,
    reasoning_effort: "low",
  };
}
