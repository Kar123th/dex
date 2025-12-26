/**
 * Add API Docs Link to Your Navigation
 * 
 * Add this component or link anywhere in your app to provide
 * easy access to the API documentation.
 */

import Link from 'next/link';

// Simple Link Component
export function ApiDocsLink() {
  return (
    <Link 
      href="/api-docs"
      className="text-blue-600 hover:text-blue-800 font-medium"
    >
      API Docs
    </Link>
  );
}

// Button Component
export function ApiDocsButton() {
  return (
    <Link href="/api-docs">
      <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
        📚 API Documentation
      </button>
    </Link>
  );
}

// Navigation Item (for TopBar or Sidebar)
export function ApiDocsNavItem() {
  return (
    <li>
      <Link 
        href="/api-docs"
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
      >
        <svg 
          className="w-5 h-5" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
          />
        </svg>
        <span>API Docs</span>
      </Link>
    </li>
  );
}

// Footer Link
export function ApiDocsFooterLink() {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-semibold text-gray-900">Developers</h3>
      <Link 
        href="/api-docs"
        className="text-gray-600 hover:text-gray-900"
      >
        API Documentation
      </Link>
      <a 
        href="/api/openapi.yaml"
        className="text-gray-600 hover:text-gray-900"
        download
      >
        Download OpenAPI Spec
      </a>
    </div>
  );
}

/**
 * Usage Examples:
 * 
 * 1. In TopBar.jsx:
 * import { ApiDocsNavItem } from '@/components/ApiDocsLinks';
 * 
 * <nav>
 *   <ul>
 *     <li><Link href="/">Home</Link></li>
 *     <ApiDocsNavItem />
 *   </ul>
 * </nav>
 * 
 * 2. In Sidebar.jsx:
 * import { ApiDocsLink } from '@/components/ApiDocsLinks';
 * 
 * <aside>
 *   <ApiDocsLink />
 * </aside>
 * 
 * 3. Anywhere:
 * import { ApiDocsButton } from '@/components/ApiDocsLinks';
 * 
 * <ApiDocsButton />
 */
