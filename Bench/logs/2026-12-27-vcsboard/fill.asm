; Fills $1000-$7FFF with $FF, then with $00, with the same store as ramwrites, and returns to
; BASIC so the region can be read back whole with BSAVE. A store that doesn't land leaves $FF.
.setcpu "65C02"
.include "machine.inc"
PTR = $3B
.segment "CODE"
  BasicStub
  php
.ifdef NOIRQ
  sei
.endif
  lda PTR
  pha
  lda PTR+1
  pha
  lda #$FF
  jsr Fill
  lda #$00
  jsr Fill
  pla
  sta PTR+1
  pla
  sta PTR
  plp
  rts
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
