import { DEFAULT_ACCENT, ACCENT_INIT_SCRIPT } from "@/lib/accent";
import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    // next-themes and the accent script change <html> before hydration
    <Html lang="de" data-accent={DEFAULT_ACCENT} suppressHydrationWarning>
      <Head>
        <script dangerouslySetInnerHTML={{ __html: ACCENT_INIT_SCRIPT }} />
        <meta
          name="description"
          content="Verwalte deine Tischtennis-Mannschaft und bleibe immer auf dem Laufenden."
        />
        <meta name="theme-color" content="#eceef4" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#232839" media="(prefers-color-scheme: dark)" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/icons/logo-apricot.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icons/app-180.png" />
        {process.env.NEXT_PUBLIC_UMAMI_ENV !== "prod" ? (
          <script
            defer
            src="https://umami.jurivoelker.de/script.js"
            data-website-id="78bb6e61-6577-4d5b-b6cf-6f574c572e96"
          />
        ) : (
          <script
            defer
            src="https://umami.jurivoelker.de/script.js"
            data-website-id="c0f1a013-df2a-4a07-b743-d64117e33f69"
          />
        )}
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
