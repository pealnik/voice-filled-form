"use client"

import React from 'react'

import {Input} from "@/components/ui/input"
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table"
import {UseFormReturn} from "react-hook-form"
import VoiceInput from "@/app/voice-input";
import {Accordion, AccordionContent, AccordionItem, AccordionTrigger,} from "@/components/ui/accordion"


interface AtmosphereStatusProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: UseFormReturn<any>
}

export function AtmosphereStatus({ form }: AtmosphereStatusProps) {
  const measurements = [
    { label: "Time of check", prefix: "t" },
    { label: "O₂ (%)  (Max. 23.5 / Min. 20.9)", prefix: "o2" },
    { label: "LEL (%)  (Max. 1%)", prefix: "lel" },
    { label: "CO (ppm)  (Max. 15)", prefix: "co" },
    { label: "H₂S (ppm)  (NIL)", prefix: "h2s" },
    { label: "Others", prefix: "others" },
  ]

  const areas = [
    { label: "WORKING AREA", prefix: "w" },
    { label: "ADJOINING AREA-1", prefix: "ad1" },
    { label: "ADJOINING AREA-2", prefix: "ad2" },
  ]

  const times = ["pre", "1", "2", "3"]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Atmosphere Status</h3>
      </div>

      <VoiceInput/>

      <Accordion type="single" collapsible>
        <AccordionItem value="atmosphere-status">
          <AccordionTrigger className="font-medium p-4 border-b rounded-none">Show atmosphere table</AccordionTrigger>
          <AccordionContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[220px]">Parameter at Work location</TableHead>
                    {areas.map((a) => (
                      <TableHead key={a.prefix} colSpan={4} className="text-center">{a.label}</TableHead>
                    ))}
                  </TableRow>
                  <TableRow>
                    {/* Sub-headers for each area's 4 columns */}
                    <TableHead />
                    {areas.map((a) => (
                      <React.Fragment key={a.prefix}>
                        <TableHead className="text-center">Pre-entry</TableHead>
                        <TableHead className="text-center">1st reading</TableHead>
                        <TableHead className="text-center">2nd reading</TableHead>
                        <TableHead className="text-center">3rd reading</TableHead>
                      </React.Fragment>
                    ))}
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {measurements.map((m) => (
                    <TableRow key={m.prefix}>
                      <TableCell className="font-medium">{m.label}</TableCell>

                      {areas.map((a) => (
                        times.map((t) => {
                          const fieldName = `${a.prefix}_${m.prefix}_${t}`

                          // time-of-check (t) -> use time input; others -> numbers/text
                          const isTime = m.prefix === 't'
                          const inputProps = isTime
                            ? { type: 'time', placeholder: 'HH:MM' }
                            : (m.prefix === 'o2' || m.prefix === 'lel' || m.prefix === 'co' || m.prefix === 'h2s')
                              ? { type: 'number', step: 'any', placeholder: '0' }
                              : { type: 'text', placeholder: '' }

                          return (
                            <TableCell key={`${a.prefix}_${t}`}>
                              <div className="flex items-center gap-1">
                                <Input
                                  {...form.register(fieldName)}
                                  {...inputProps}
                                  className="h-8 text-center flex-1"
                                />
                              </div>
                            </TableCell>
                          )
                        })
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

    </div>
  )
}
