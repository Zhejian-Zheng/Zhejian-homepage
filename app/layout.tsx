import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import localFont from "next/font/local";
import { LanguageProvider } from "./components/language";
import PageTransition from "./components/PageTransition";
import SiteNav from "./components/SiteNav";
import DigitalBackdrop from "./components/DigitalBackdrop";
import { getLanguage, siteUrl } from "./site";
import "./globals.css";

const plex = localFont({
	src: "./fonts/IBM_Plex_Sans-latin.woff2",
	variable: "--font-plex",
	weight: "400 600",
	style: "normal",
	display: "swap"
});

const jetbrains = localFont({
	src: "./fonts/JetBrains_Mono-latin.woff2",
	variable: "--font-jetbrains",
	weight: "400 500",
	style: "normal",
	display: "swap"
});

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: "Zhejian Zheng · Software Engineer"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	const language = getLanguage();
	return (
		<html lang={language === "zh" ? "zh-CN" : "en"}>
			<body className={`${GeistSans.variable} ${plex.variable} ${jetbrains.variable} min-h-screen bg-field-ink text-field-paper antialiased`}>
				<Link className="skip-link" href="#main-content">{language === "zh" ? "跳到主要内容" : "Skip to main content"}</Link>
				<DigitalBackdrop />
				<LanguageProvider initialLanguage={language}>
					<SiteNav />
					<PageTransition />
					{children}
				</LanguageProvider>
			</body>
		</html>
	);
}
