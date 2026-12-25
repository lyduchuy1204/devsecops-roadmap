import Link from "next/link"

import { buttonClass } from "@/components/ui/Button"

export default function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <p className="font-mono text-sm font-bold text-muted">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Page not found · Không tìm thấy trang</h1>
      <p className="mt-3 text-muted">
        The page does not exist or was moved. · Trang này không tồn tại hoặc đã được chuyển đi.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/en" className={buttonClass("primary")}>
          Home (English)
        </Link>
        <Link href="/vi" className={buttonClass("outline")}>
          Trang chủ (Tiếng Việt)
        </Link>
      </div>
    </div>
  )
}
