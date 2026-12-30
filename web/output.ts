export async function outputMessage(text: string, copy: boolean, name: string) {
  if (!text) return
  if (copy) {
    try {
      await navigator.clipboard.writeText(text)
      return 'copied'
    } catch { return 'failed' }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  link.download = 'refundthread-' + name + '.txt'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  return 'downloaded'
}
