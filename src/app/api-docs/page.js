'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import Redoc to avoid SSR issues
const RedocStandalone = dynamic(
  () => import('redoc').then((mod) => mod.RedocStandalone),
  { ssr: false }
);

export default function ApiDocsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="api-docs-wrapper">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading API Documentation...</p>
        </div>
        <style jsx>{`
          .api-docs-wrapper {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            width: 100vw;
            height: 100vh;
            background: #ffffff;
            z-index: 9999;
          }
          
          .loading-spinner {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            color: #6366f1;
          }
          
          .spinner {
            border: 3px solid #f3f4f6;
            border-top: 3px solid #6366f1;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 16px;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
      <style jsx global>{`
        /* Force full page for API docs */
        body {
          margin: 0 !important;
          padding: 0 !important;
          overflow: auto !important;
          background: #ffffff !important;
        }
        
        /* Hide all parent layout elements on this page */
        body > div > nav,
        body > div > aside,
        body > div > header,
        body > div > footer,
        .sidebar,
        [class*="Sidebar"],
        [class*="sidebar"] {
          display: none !important;
        }
        
        /* Make main content full width */
        body > div > main,
        main {
          margin: 0 !important;
          margin-left: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
          background: #ffffff !important;
        }
        
        .api-docs-wrapper {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100vw;
          height: 100vh;
          overflow: auto;
          background: #ffffff;
          z-index: 9999;
        }
        
        /* Redoc specific overrides */
        .redoc-wrap {
          background: #ffffff !important;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 5px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
      <div className="api-docs-wrapper">
        <RedocStandalone
          specUrl="/api/openapi"
          options={{
            scrollYOffset: 0,
            hideDownloadButton: false,
            disableSearch: false,
            theme: {
              colors: {
                primary: {
                  main: '#6366f1'
                },
                success: {
                  main: '#10b981'
                },
                warning: {
                  main: '#f59e0b'
                },
                error: {
                  main: '#ef4444'
                },
                text: {
                  primary: '#1f2937',
                  secondary: '#6b7280'
                }
              },
              typography: {
                fontSize: '14px',
                fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
                headings: {
                  fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
                },
                code: {
                  fontSize: '13px',
                  fontFamily: 'JetBrains Mono, Monaco, Consolas, monospace'
                }
              },
              sidebar: {
                backgroundColor: '#1f2937',
                textColor: '#9ca3af',
                activeTextColor: '#ffffff',
                width: '260px'
              },
              rightPanel: {
                backgroundColor: '#1f2937',
                textColor: '#f9fafb'
              }
            },
            expandResponses: '200,201',
            jsonSampleExpandLevel: 2,
            hideHostname: false,
            pathInMiddlePanel: false,
            nativeScrollbars: false,
            requiredPropsFirst: true,
            sortPropsAlphabetically: false,
            expandDefaultServerVariables: true,
            showExtensions: true
          }}
        />
      </div>
    </>
  );
}
