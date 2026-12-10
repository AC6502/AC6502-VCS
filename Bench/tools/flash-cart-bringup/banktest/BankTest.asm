; Flash Cart bank test, for an ACE with an AC6502-PICOVDP on BIOS 2.x (6502-VDP.inc).
;
; At reset: selects each of the 128 bank values $00-$7F in turn, sums the 8,192
; bytes it then sees at $C000-$DFFF, and prints one line per bank over serial:
;
;   BB SSSS        bank value, 16-bit sum of the window
;
; then DONE. $00-$3E are U1, $3F is U1's last bank (the fixed region seen
; through the window), $40-$7F are U2. The image fills every bank with a pattern
; of its own, so a bank-select line that is stuck, floating or crossed gives a
; wrong sum on the line for the bank it broke. The expected sums come from the
; .crt, computed by make-image.py. Press reset to run it again.
;
; Output goes to serial even with the video card fitted: SetIOMode bit 0.

.setcpu "65C02"
.include "6502-VDP.inc"

BANK      = $E000               ; the bank register: write-only, any address $E000-$FFFF
BANKSHDW  = $3A                 ; the only record of what is selected
PTR       = $3B                 ; 2 bytes
SUM       = $40                 ; 2 bytes
CURBANK   = $42

.segment "FIXED"

SetBank:
  sta BANKSHDW
  sta BANK
  rts

CartReset:
  ldx #$ff
  txs
  stz BANKSHDW                  ; RESB has cleared the register to 0
  jsr KernalInit                ; leaves interrupts off
  cli
  lda #$01                      ; console output to serial
  jsr SetIOMode

  lda #<Banner
  ldy #>Banner
  jsr PrintStr

  stz CURBANK
@Bank:
  lda CURBANK
  jsr SetBank

  stz SUM
  stz SUM+1
  stz PTR
  lda #$C0
  sta PTR+1
  ldy #0
@Byte:
  lda (PTR),y
  clc
  adc SUM
  sta SUM
  bcc @NoCarry
  inc SUM+1
@NoCarry:
  iny
  bne @Byte
  inc PTR+1
  lda PTR+1
  cmp #$E0
  bne @Byte

  lda CURBANK
  jsr PrintHex
  lda #' '
  jsr Chrout
  lda SUM+1
  jsr PrintHex
  lda SUM
  jsr PrintHex
  lda #CHAR_CR
  jsr Chrout
  lda #CHAR_LF
  jsr Chrout

  inc CURBANK
  lda CURBANK
  cmp #$80
  bne @Bank

  lda #$00
  jsr SetBank
  lda #<DoneMsg
  ldy #>DoneMsg
  jsr PrintStr
@Halt:
  bra @Halt

; A = byte, printed as two hex digits.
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
  adc #6                        ; carry is set: +7 takes 10 to 'A'
@Digit:
  adc #'0'
  jmp Chrout

IrqTrampoline:
  jmp (IRQ_PTR)

NmiTrampoline:
  jmp (NMI_PTR)

Banner:
  .byte CHAR_CR, CHAR_LF, "FLASH CART BANK TEST", CHAR_CR, CHAR_LF, $00
DoneMsg:
  .byte "DONE", CHAR_CR, CHAR_LF, $00

.segment "VECTORS"
.word NmiTrampoline
.word CartReset
.word IrqTrampoline
