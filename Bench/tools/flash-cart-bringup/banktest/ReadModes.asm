; Flash Cart read test: does the cycle BEFORE a read decide whether it fails?
; For an ACE with an AC6502-PICOVDP on BIOS 2.x.
;
; For every bank $00-$7F, pages $CF and $D7 are each read 4 times over, every byte
; twice in a row, in two addressing modes:
;
;   (zp),y   lda (PTR),y / cmp (PTR),y   the cycle before the data read is the
;                                        pointer at $003C, so the address bus
;                                        goes $00xx -> $CFxx and crosses $8xxx/$9xxx
;   abs,y    lda $CF00,y / cmp $CF00,y   the cycle before is the operand fetch
;                                        from this code at $E0xx-$E1xx, so A15
;                                        and A14 never move
;
; A mismatch is a byte whose two reads disagree. One line per pass of all banks:
;
;   P NNNN CFZ eeee CFA eeee D7Z eeee D7A eeee
;
; Z = (zp),y, A = abs,y, eeee = mismatches this pass. Interrupts stay on.

.setcpu "65C02"
.include "6502-VDP.inc"

BANK      = $E000
BANKSHDW  = $3A
PTR       = $3B                 ; 2 bytes, PTR+1 is $3C
CURBANK   = $42
REP       = $43
PASS      = $45                 ; 2 bytes
CNT       = $50                 ; 4 counters x 2 bytes: CFZ, CFA, D7Z, D7A

.segment "FIXED"

SetBank:
  sta BANKSHDW
  sta BANK
  rts

CartReset:
  ldx #$ff
  txs
  stz BANKSHDW
  jsr KernalInit
  cli
  lda #$01
  jsr SetIOMode
  lda #<Banner
  ldy #>Banner
  jsr PrintStr
  stz PASS
  stz PASS+1

Pass:
  ldx #7
@Clr:
  stz CNT,x
  dex
  bpl @Clr
  stz CURBANK
@Bank:
  lda CURBANK
  jsr SetBank
  lda #4
  sta REP
@Rep:
  ; --- page $CF, (zp),y ---
  stz PTR
  lda #$CF
  sta PTR+1
  ldx #0
  jsr ScanZp
  ; --- page $CF, abs,y ---
  ldx #2
  ldy #0
@CfA:
  lda $CF00,y
  cmp $CF00,y
  beq @CfAok
  jsr Count
@CfAok:
  iny
  bne @CfA
  ; --- page $D7, (zp),y ---
  lda #$D7
  sta PTR+1
  ldx #4
  jsr ScanZp
  ; --- page $D7, abs,y ---
  ldx #6
  ldy #0
@D7A:
  lda $D700,y
  cmp $D700,y
  beq @D7Aok
  jsr Count
@D7Aok:
  iny
  bne @D7A
  dec REP
  bne @Rep

  inc CURBANK
  lda CURBANK
  cmp #$80
  bne @Bank

  lda #0
  jsr SetBank
  lda #'P'
  jsr Chrout
  lda #' '
  jsr Chrout
  lda PASS+1
  jsr PrintHex
  lda PASS
  jsr PrintHex
  ldx #0
@Out:
  lda #' '
  jsr Chrout
  lda Labels,x
  jsr Chrout
  lda Labels+1,x
  jsr Chrout
  lda Labels+2,x
  jsr Chrout
  lda #' '
  jsr Chrout
  phx
  txa
  lsr                           ; label index x3/... counters are 2 bytes each:
  tax                           ;   label offset 0,4,8,12 -> counter 0,2,4,6
  lda CNT+1,x
  jsr PrintHex
  lda CNT,x
  jsr PrintHex
  plx
  inx
  inx
  inx
  inx
  cpx #16
  bne @Out
  lda #CHAR_CR
  jsr Chrout
  lda #CHAR_LF
  jsr Chrout
  inc PASS
  bne @NoHi
  inc PASS+1
@NoHi:
  jmp Pass

; Read the page at (PTR) twice per byte; X = counter offset.
ScanZp:
  ldy #0
@Loop:
  lda (PTR),y
  cmp (PTR),y
  beq @Ok
  jsr Count
@Ok:
  iny
  bne @Loop
  rts

; Add one to the counter at CNT,X.
Count:
  inc CNT,x
  bne @Done
  inc CNT+1,x
@Done:
  rts

PrintHex:
  pha
  lsr
  lsr
  lsr
  lsr
  jsr PrintNibble
  pla
  and #$0F
PrintNibble:
  cmp #10
  bcc @Digit
  adc #6
@Digit:
  adc #'0'
  jmp Chrout

IrqTrampoline:
  jmp (IRQ_PTR)

NmiTrampoline:
  jmp (NMI_PTR)

Labels:
  .byte "CFZ CFA D7Z D7A "
Banner:
  .byte CHAR_CR, CHAR_LF, "FLASH CART READ-MODES TEST", CHAR_CR, CHAR_LF, $00

.segment "VECTORS"
.word NmiTrampoline
.word CartReset
.word IrqTrampoline
