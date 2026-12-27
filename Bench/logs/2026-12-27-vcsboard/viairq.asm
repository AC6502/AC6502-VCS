; The 65C22's interrupt, from its pin to the CPU: timer 1 free-runs with a period of 10,000 cycles
; for about a million cycles, first with its interrupt off (the control), then on, and the handler
; counts. Prints O nnnn (off: 0 expected), I nnnn (on: about 100 at any clock speed), then !
.setcpu "65C02"
.include "machine.inc"
IRQ_PTR := $0300
T1CL := $9404
T1CH := $9405
T1LL := $9406
T1LH := $9407
ACR  := $940B
IER  := $940E
.segment "CODE"
  BasicStub
  php
  sei
  lda IRQ_PTR
  sta Old
  lda IRQ_PTR+1
  sta Old+1
  lda ACR
  sta OldAcr
  lda #<Handler
  sta IRQ_PTR
  lda #>Handler
  sta IRQ_PTR+1
  lda #$40              ; timer 1 free-running, PB7 left alone
  sta ACR
  lda #<9998            ; period 9998 + 2
  sta T1LL
  lda #>9998
  sta T1CH
  lda #$40              ; its interrupt off
  sta IER
  lda #'O'
  jsr Phase
  lda #$C0              ; and on
  sta IER
  lda #'I'
  jsr Phase
  sei
  lda #$40
  sta IER
  lda T1CL
  lda OldAcr
  sta ACR
  lda Old
  sta IRQ_PTR
  lda Old+1
  sta IRQ_PTR+1
  lda #'!'
  jsr SerialChrout
  jsr Crlf
  plp
  rts
Phase:
  pha
  stz Count
  stz Count+1
  cli
  ldx #0                ; 3 x 256 x 256 x 5 cycles, about a million
  ldy #0
  lda #3
Wait:
  dex
  bne Wait
  dey
  bne Wait
  dec
  bne Wait
  sei
  pla
  jsr SerialChrout
  lda #' '
  jsr SerialChrout
  lda Count+1
  jsr Hex
  lda Count
  jsr Hex
Crlf:
  lda #13
  jsr SerialChrout
  lda #10
  jmp SerialChrout
Hex:
  pha
  lsr
  lsr
  lsr
  lsr
  jsr Digit
  pla
  and #$0F
Digit:
  cmp #10
  bcc @D
  adc #6
@D:
  adc #'0'
  jmp SerialChrout
Handler:
  bit $940D             ; IFR b6: timer 1
  bvc @Chain
  pha
  lda IER               ; reads back with b7 set; b6 is timer 1's enable
  and #$40
  beq @Other
  lda T1CL              ; acknowledge
  inc Count
  bne @Done
  inc Count+1
@Done:
  pla
  rti
@Other:
  pla
@Chain:
  jmp (Old)
Old:    .res 2
OldAcr: .res 1
Count:  .res 2
