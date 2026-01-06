import type { Metadata } from "next";
import * as React from "react";
import { ReactNode, Suspense } from "react";
import "../styles/globals.scss";
import Header from "@/app/components/Header";
import Navigation from "@/app/components/Navigation";
import Messages from "@/app/components/Messages";
import ReactQueryPreLoader from "@/components/react-query/ReactQueryPreLoader";
import AuthProvider from "@/app/auth/components/AuthProvider";
import ErrorBoundary from "@/components/error/ErrorBoundary";
import GlobalErrorCatcher from "@/components/error/GlobalErrorCatcher";

export const metadata: Metadata = {
  title: "YK Admin",
  description: "YK 법무법인 Admin",
  robots: {
    index: false, // = noindex
    follow: false, // = nofollow
  },
};

export default async function Layout({
  children,
  modal,
}: {
  children: ReactNode;
  modal: ReactNode;
}) {
  return (
    <html lang="ko" className="h-full bg-Gray_f4 custom-scroll-hidden">
      <body className="h-full bg-gray-100">
        <GlobalErrorCatcher />
        <ErrorBoundary>
          <AuthProvider>
            <Suspense fallback={null}>
              <ReactQueryPreLoader>
                <Header />
                <Navigation>
                  {modal}
                  {children}
                </Navigation>
                <Messages />
              </ReactQueryPreLoader>
            </Suspense>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
