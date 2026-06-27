import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { PageViewTracker } from "@/components/layout/page-view-tracker";

import { SITE_CONFIG } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
    title: {
        default: SITE_CONFIG.name,
        template: `%s | ${SITE_CONFIG.name}`
    },

    description: SITE_CONFIG.description,
    keywords: ["博客", "个人博客", "Markdown", "知识分享", "写作"],

    authors: [{
        name: SITE_CONFIG.author
    }],

    creator: SITE_CONFIG.author,

    openGraph: {
        type: "website",
        locale: SITE_CONFIG.locale,
        url: SITE_CONFIG.url,
        siteName: SITE_CONFIG.name,
        title: SITE_CONFIG.name,
        description: SITE_CONFIG.description
    },

    twitter: {
        card: "summary_large_image",
        title: SITE_CONFIG.name,
        description: SITE_CONFIG.description
    },

    robots: {
        index: true,
        follow: true
    }
};

export default function RootLayout(
    {
        children
    }: {
        children: React.ReactNode;
    }
) {
    return (
        <html lang={SITE_CONFIG.locale} suppressHydrationWarning>
            <body className="min-h-screen flex flex-col">
                <Header />
                <PageViewTracker />
                <main
                    className="flex-1 pt-16 bg-paper"
                >{children}</main>
            </body>
        </html>
    );
}