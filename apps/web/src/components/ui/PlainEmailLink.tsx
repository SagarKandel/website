'use client'

function escapeAttr(v: string): string {
  return v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Renders a plain mailto: link wrapped in Cloudflare's <!--email_off--> directive
 * so Cloudflare Email Address Obfuscation does not hide the address when JS is disabled.
 */
export function PlainEmailLink({
  email,
  className = '',
  label,
}: {
  email: string
  className?: string
  label?: string
}) {
  const safeEmail = escapeAttr(email)
  const safeLabel = escapeAttr(label || email)
  const safeClass = escapeAttr(className)

  return (
    <span
      dangerouslySetInnerHTML={{
        __html: `<!--email_off--><a href="mailto:${safeEmail}" class="${safeClass}">${safeLabel}</a><!--/email_off-->`,
      }}
    />
  )
}
