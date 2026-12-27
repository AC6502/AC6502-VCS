; Forty times: fills $1000-$7FFF with $FF, then $00, with the same store as ramwrites, and
; prints how many bytes are not $00. A store that doesn't land leaves $FF.
.setcpu "65C02"
.include "machine.inc"
PTR = $3B
.segment "CODE"
  BasicStub
  lda PTR
  pha
  lda PTR+1
  pha
  lda #40
  sta Runs
Again:
  lda #$FF
  jsr Fill
  lda #$00
  jsr Fill
  stz Bad
  stz Bad+1
  lda #$10
  sta PTR+1
  ldy #0
@C:
  lda (PTR),y
  beq @Ok
  inc Bad
  bne @Ok
  inc Bad+1
@Ok:
  iny
  bne @C
  inc PTR+1
  lda PTR+1
  cmp #$80
  bne @C
  lda Bad+1
  jsr Hex
  lda Bad
  jsr Hex
  lda #' '
  jsr SerialChrout
  dec Runs
  bne Again
  lda #'!'
  jsr SerialChrout
  pla
  sta PTR+1
  pla
  sta PTR
  rts
Hex:
  pha
  lsr
  lsr
  lsr
  lsr
  jsr Dig
  pla
  and #$0F
Dig:
  cmp #10
  bcc @D
  adc #6
@D:
  adc #'0'
  jmp SerialChrout
Runs: .res 1
Bad: .res 2
Fill:
  sta Val
  lda #$10
  sta PTR+1
  stz PTR
  ldy #0
@L:
  tya
  and #0
  eor Val
  sta (PTR),y
  iny
  bne @L
  inc PTR+1
  lda PTR+1
  cmp #$80
  bne @L
  rts
Val: .res 1
