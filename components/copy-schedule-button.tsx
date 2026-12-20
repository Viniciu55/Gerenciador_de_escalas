"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import type { RoleType } from "@/lib/schedule-builder-api"
import type { ScheduleType } from "@/lib/types"

const TITLES: Record<ScheduleType, string> = {
  louvor: "🎶 ESCALA DO LOUVOR",
  sonoplastia: "🎚️ ESCALA DA SONOPLASTIA",
  midia: "💻 ESCALA DA MÍDIA",
}
const DIVIDER = "━━━━━━━━━━━━━━━━━━━"
const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "long" })

function formatDate(date: Date) {
  return `${format(date, "dd/MM")} (${weekday.format(date)})`
}

interface CopyScheduleButtonProps {
  scheduleType: ScheduleType
  rehearsal?: Date
  sunday?: Date
  cells: { role: RoleType; name?: string | null }[]
}

export function CopyScheduleButton({ scheduleType, rehearsal, sunday, cells }: CopyScheduleButtonProps) {
  const [copied, setCopied] = useState(false)
  const [manualText, setManualText] = useState("")
  const dates: string[] = []
  if (rehearsal) dates.push(`📅 ENSAIO: ${formatDate(rehearsal)}`)
  if (sunday) dates.push(`⛪ CULTO: ${formatDate(sunday)}`)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    const title = TITLES[scheduleType]
    const lines = [sunday ? `${title} *${format(sunday, "dd/MM")}*` : title]
    if (rehearsal) lines.push(`• 📅 ENSAIO: *${formatDate(rehearsal)}*`)

    const assignments: string[] = []
    for (const { role, name } of cells) {
      const member = name?.trim()
      if (!member) continue
      const label = role.key === "ministro" ? "Ministro(a)" : role.label
      assignments.push(` ${role.icon} ${label}: *${member}*`)
    }
    if (assignments.length) lines.push(DIVIDER, ...assignments, DIVIDER)
    const text = lines.join("\n")

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
      setManualText(text)
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-24 text-xs"
        onClick={handleCopy}
        aria-label={`Copiar escala para o WhatsApp — ${dates.join(" e ")}`}
      >
        {copied ? <Check className="text-primary" /> : <Copy />}
        <span aria-live="polite">{copied ? "Copiado!" : "Copiar"}</span>
      </Button>
      <Dialog open={!!manualText} onOpenChange={() => setManualText("")}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Copiar escala para o WhatsApp</DialogTitle>
            <DialogDescription>
              O navegador bloqueou a cópia automática. Copie o texto abaixo e cole no WhatsApp.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            aria-label="Escala em texto"
            readOnly
            value={manualText}
            onFocus={event => event.currentTarget.select()}
            className="max-h-[55dvh]"
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
