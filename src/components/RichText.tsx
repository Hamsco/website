import Link from 'next/link'
import React from 'react'

interface LexicalNode {
  type?: string
  tag?: string
  text?: string
  format?: number
  url?: string
  fields?: {
    url?: string
    newTab?: boolean
    linkType?: string
  }
  listType?: string
  children?: LexicalNode[]
}

function renderNode(node: LexicalNode, idx: number): React.ReactNode {
  if (!node) return null

  if (node.type === 'text') {
    let content: React.ReactNode = node.text || ''
    const format = node.format || 0
    if (format & 1) content = <strong key={`b-${idx}`}>{content}</strong>
    if (format & 2) content = <em key={`i-${idx}`}>{content}</em>
    if (format & 8) content = <u key={`u-${idx}`}>{content}</u>
    return <React.Fragment key={idx}>{content}</React.Fragment>
  }

  const children = Array.isArray(node.children)
    ? node.children.map((child, childIdx) => renderNode(child, childIdx))
    : null

  switch (node.type) {
    case 'paragraph':
      return (
        <p key={idx} className="mb-4 text-[var(--hamsco-ink)] leading-relaxed">
          {children}
        </p>
      )
    case 'heading': {
      const Tag = (node.tag === 'h2' || node.tag === 'h3' || node.tag === 'h4'
        ? node.tag
        : 'h3') as 'h2' | 'h3' | 'h4'
      return (
        <Tag key={idx} className="mt-7 mb-3 text-[var(--hamsco-ink-strong)]">
          {children}
        </Tag>
      )
    }
    case 'list':
      if (node.listType === 'number') {
        return (
          <ol key={idx} className="list-decimal pl-6 mb-4 space-y-1.5 text-[var(--hamsco-ink)]">
            {children}
          </ol>
        )
      }
      return (
        <ul key={idx} className="list-disc pl-6 mb-4 space-y-1.5 text-[var(--hamsco-ink)]">
          {children}
        </ul>
      )
    case 'listitem':
      return <li key={idx}>{children}</li>
    case 'link': {
      const href = node.fields?.url || node.url || '#'
      const isExternal = /^https?:\/\//i.test(href) || Boolean(node.fields?.newTab)
      if (!isExternal && href.startsWith('/')) {
        return (
          <Link key={idx} href={href} className="hamsco-link inline">
            {children}
          </Link>
        )
      }
      return (
        <a
          key={idx}
          href={href}
          className="hamsco-link inline"
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
        >
          {children}
        </a>
      )
    }
    default:
      return <React.Fragment key={idx}>{children}</React.Fragment>
  }
}

export function RichText({ content }: { content: unknown }) {
  if (!content || typeof content !== 'object') return null
  const root = (content as { root?: LexicalNode }).root
  if (!root || !Array.isArray(root.children)) return null

  return <div className="max-w-none">{root.children.map((n, i) => renderNode(n, i))}</div>
}
