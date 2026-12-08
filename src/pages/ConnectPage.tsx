import { useState } from "react";
import { Check, Copy, MessageSquare, RefreshCw, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";

const APP_NAME = "Amino Fuel Labs";
const SERVER_SLUG = "amino-fuel-labs";

function useMcpUrl() {
  return typeof window !== "undefined"
    ? new URL("/mcp", window.location.origin).toString()
    : "";
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-2"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // clipboard unavailable
        }
      }}
    >
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

function StepList({ steps }: { steps: React.ReactNode[] }) {
  return (
    <ol className="space-y-3 mt-4">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-3 text-sm text-white/90 leading-relaxed">
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
            {i + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

export default function ConnectPage() {
  const mcpUrl = useMcpUrl();
  const claudeUrl = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent(APP_NAME)}&connectorUrl=${encodeURIComponent(mcpUrl)}`;
  const claudeCodeCmd = `claude mcp add --scope user --transport http ${SERVER_SLUG} '${mcpUrl.replace(/'/g, `'\\''`)}'`;

  return (
    <main className="min-h-screen bg-background py-16 sm:py-24">
      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-5xl text-white mb-4">
          Connect an AI Assistant
        </h1>
        <p className="text-white/80 text-base sm:text-lg leading-relaxed mb-10">
          {APP_NAME} works with AI assistants like ChatGPT and Claude. Once connected, your assistant
          can search the research peptide catalog, check product details and purity, validate promo
          codes, and look up your orders — all for laboratory research use only.
        </p>

        {/* Server URL */}
        <section className="rounded-xl border border-border bg-card p-6 mb-10">
          <h2 className="font-display text-xl text-white mb-2">Your connection URL</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Copy this address — you'll paste it into your AI assistant in the steps below.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <code className="flex-1 break-all rounded-lg bg-muted/40 border border-border px-4 py-3 text-sm text-primary font-mono">
              {mcpUrl || "Loading…"}
            </code>
            <CopyButton text={mcpUrl} label="Copy URL" />
          </div>
        </section>

        {/* Connect steps */}
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <MessageSquare className="w-6 h-6 text-primary" />
            <h2 className="font-display text-2xl text-white">Connect your assistant</h2>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold text-white mb-1">ChatGPT</h3>
              <StepList
                steps={[
                  <>
                    Open{" "}
                    <a className="text-primary hover:underline" href="https://chatgpt.com/#settings/Connectors/Advanced" target="_blank" rel="noopener noreferrer">
                      ChatGPT connector settings
                    </a>{" "}
                    and enable Developer mode (read the risk notice shown there). If Developer mode is
                    unavailable, ask your ChatGPT admin to enable it.
                  </>,
                  <>
                    Open the{" "}
                    <a className="text-primary hover:underline" href="https://chatgpt.com/plugins#settings/Connectors?create-connector=true&redirectAfter=%2Fplugins" target="_blank" rel="noopener noreferrer">
                      new connector dialog
                    </a>.
                  </>,
                  <>
                    Enter <strong>{APP_NAME}</strong> as the name and paste the connection URL above.
                  </>,
                  <>
                    Review the details, check "I understand and want to continue" (ChatGPT shows this
                    for every custom connector), then click <strong>Create</strong>.
                  </>,
                  <>Enable it from the chat composer, then ask ChatGPT to use {APP_NAME}.</>,
                ]}
              />
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold text-white mb-1">Claude</h3>
              <StepList
                steps={[
                  <>
                    Open the{" "}
                    <a className="text-primary hover:underline" href={claudeUrl} target="_blank" rel="noopener noreferrer">
                      pre-filled connector form
                    </a>{" "}
                    — the name and URL are already entered for you.
                  </>,
                  <>
                    Review the details and click <strong>Add</strong>.
                  </>,
                  <>
                    If the form doesn't open, go to Claude's Connectors page, choose{" "}
                    <strong>Add custom connector</strong>, name it {APP_NAME}, and paste the
                    connection URL above.
                  </>,
                  <>Enable the connector from the chat composer, then ask Claude to use it.</>,
                ]}
              />
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold text-white mb-1 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-primary" /> Claude Code
              </h3>
              <StepList
                steps={[
                  <>Run this one-line command in your terminal:</>,
                  <>Then start Claude Code and type /mcp to confirm {APP_NAME} is connected.</>,
                  <>Ask Claude Code to use {APP_NAME}.</>,
                ]}
              />
              <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:items-center">
                <code className="flex-1 break-all rounded-lg bg-muted/40 border border-border px-4 py-3 text-xs text-primary font-mono">
                  {claudeCodeCmd}
                </code>
                <CopyButton text={claudeCodeCmd} label="Copy command" />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold text-white mb-1">Other AI assistants</h3>
              <StepList
                steps={[
                  <>Open your assistant's MCP server or custom connector settings.</>,
                  <>Create a remote MCP server connection.</>,
                  <>Name it {APP_NAME} and paste the connection URL above.</>,
                  <>Finish any sign-in or authorization prompts.</>,
                  <>Enable the connection, then ask your assistant to use it.</>,
                ]}
              />
            </div>
          </div>
        </section>

        {/* Refresh steps */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <RefreshCw className="w-6 h-6 text-primary" />
            <h2 className="font-display text-2xl text-white">Refresh after we ship updates</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Your assistant remembers the connection from when you set it up. When we add new
            features, refresh the connection so your assistant picks up the latest version.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-bold text-white text-sm mb-2">ChatGPT</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                Open ChatGPT's Plugins page, select {APP_NAME}, scroll to Information, and click
                Refresh. If the URL changed, delete it and connect again with the latest URL.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-bold text-white text-sm mb-2">Claude</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                Open the Connectors page, select the connector, and refresh its tools. If the URL
                changed, remove it and connect again with the latest URL.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-bold text-white text-sm mb-2">Claude Code</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                Start a new session — the latest version loads automatically. If the URL changed,
                remove the old connection and run the install command again.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-bold text-white text-sm mb-2">Other assistants</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                Open your assistant's MCP settings, select this connection, and refresh or
                reconnect it. If the URL changed, paste the latest URL from above.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
