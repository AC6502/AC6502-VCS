; Flash Cart read-stability test, for an ACE with an AC6502-PICOVDP on BIOS 2.x.
;
; Reads every byte of all 128 bank values twice in a row (lda, then cmp of the
; same address) and prints any byte whose two reads disagree:
;
;   ! BB AAAA X1 X2        bank, CPU address, first read, second read
;
; A pass covers all 1 MB. Passes alternate between interrupts OFF and ON, and
; each ends with a line
;
;   P NNNN I M EEEE        pass number, I = 0 (IRQs off) or 1 (on), errors this pass
;
; Printing happens with interrupts on. The test needs no expected data, so it
; runs on any image; flash it over BankTest-1M.crt and the data is random.

.setcpu "65C02"
.include "6502-VDP.inc"

BANK      = $E000
BANKSHDW  = $3A
PTR       = $3B                 ; 2 bytes
CURBANK   = $42
FIRST     = $43
SECOND    = $44
PASS      = $45                 ; 2 bytes
ERRS      = $47                 ; 2 bytes
IRQMODE   = $49                 ; 0 = interrupts off during the sweep, 1 = on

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
  stz IRQMODE

Pass:
  stz ERRS
  stz ERRS+1
  stz CURBANK
@Bank:
  lda CURBANK
  jsr SetBank
  stz PTR
  lda #$C0
  sta PTR+1
  ldy #0
  lda IRQMODE
  bne @Scan
  sei
@Scan:
  lda (PTR),y
  cmp (PTR),y
  bne @Mismatch
@Next:
  iny
  bne @Scan
  inc PTR+1
  lda PTR+1
  cmp #$E0
  bne @Scan
  cli
  inc CURBANK
  lda CURBANK
  cmp #$80
  bne @Bank
  jmp EndPass

@Mismatch:
  sta FIRST
  lda (PTR),y                   ; read it a third time: what it settles to
  sta SECOND
  cli
  phy
  inc ERRS
  bne @NoHi
  inc ERRS+1
@NoHi:
  lda #'!'
  jsr Chrout
  lda #' '
  jsr Chrout
  lda CURBANK
  jsr PrintHex
  lda #' '
  jsr Chrout
  lda PTR+1
  jsr PrintHex
  pla
  pha
  jsr PrintHex                  ; low byte of the address is Y
  lda #' '
  jsr Chrout
  lda FIRST
  jsr PrintHex
  lda #' '
  jsr Chrout
  lda SECOND
  jsr PrintHex
  jsr NewLine
  ply
  lda CURBANK                   ; printing may have touched nothing banked,
  jsr SetBank                   ;   but put the register back to be sure
  lda IRQMODE
  bne @Next
  sei
  bra @Next

EndPass:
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
  lda #' '
  jsr Chrout
  lda #'I'
  jsr Chrout
  lda #' '
  jsr Chrout
  lda IRQMODE
  ora #'0'
  jsr Chrout
  lda #' '
  jsr Chrout
  lda ERRS+1
  jsr PrintHex
  lda ERRS
  jsr PrintHex
  jsr NewLine
  inc PASS
  bne @NoPassHi
  inc PASS+1
@NoPassHi:
  lda IRQMODE
  eor #$01
  sta IRQMODE
  jmp Pass

NewLine:
  lda #CHAR_CR
  jsr Chrout
  lda #CHAR_LF
  jmp Chrout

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

Banner:
  .byte CHAR_CR, CHAR_LF, "FLASH CART READ-TWICE TEST", CHAR_CR, CHAR_LF, $00

.segment "VECTORS"
.word NmiTrampoline
.word CartReset
.word IrqTrampoline
