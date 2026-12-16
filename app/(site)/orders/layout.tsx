import type { ReactNode } from 'react'

export default function PrivateAnalyticsLayout({ children }: { children: ReactNode }) {
  return <div className="ph-no-capture" style={{ display: 'contents' }}>{children}</div>
}
