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

  const handleDataExtracted = (data: Record<string, string>) => {
    // Get current time in HH:MM:SS format (with seconds)
    const currentTime = new Date().toTimeString().slice(0, 8);

    // Track which area/time combinations we've seen
    const timeFieldsToUpdate = new Set<string>();

    // Update form values with extracted atmospheric data
    Object.entries(data).forEach(([fieldName, value]) => {
      // Only update atmospheric fields (those with prefixes w_, ad1_, ad2_)
      if (fieldName.startsWith('w_') || fieldName.startsWith('ad1_') || fieldName.startsWith('ad2_')) {
        form.setValue(fieldName, value);

        // Extract area and time from field name (format: area_measurement_time)
        // e.g., "w_o2_pre" -> area: "w", time: "pre"
        const parts = fieldName.split('_');
        if (parts.length === 3) {
          const area = parts[0]; // w, ad1, ad2
          const time = parts[2]; // pre, 1, 2, 3
          const timeField = `${area}_t_${time}`;
          timeFieldsToUpdate.add(timeField);
        }
      }
    });

    // Set the time for all the columns that were updated (only if not already set)
    timeFieldsToUpdate.forEach(timeField => {
      const existingTime = form.getValues(timeField);
      if (!existingTime || existingTime.trim() === '') {
        form.setValue(timeField, currentTime);
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Atmosphere Status</h3>
      </div>

      <VoiceInput onDataExtracted={handleDataExtracted} />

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

                          // time-of-check (t) -> use time input with step="1" for HH:MM:SS; others -> numbers/text
                          const isTime = m.prefix === 't'
                          const inputProps = isTime
                            ? { type: 'time' as const, step: '1' }
                            : (m.prefix === 'o2' || m.prefix === 'lel' || m.prefix === 'co' || m.prefix === 'h2s')
                              ? { type: 'number' as const, step: 'any', placeholder: '0' }
                              : { type: 'text' as const, placeholder: '' }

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
