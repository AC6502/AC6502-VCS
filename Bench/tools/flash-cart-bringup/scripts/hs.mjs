const { openHelper } = await import(process.cwd() + '/src/session.js')
try {
  const h = await openHelper('/dev/cu.usbmodem8401', { onWait: () => console.log('waiting for reset…') })
  console.log('PING ok; VERSION:', await h.device.version())
  h.close()
} catch (e) { console.log('FAIL:', e.message, e.cause?.message ?? '') }
process.exit(0)
