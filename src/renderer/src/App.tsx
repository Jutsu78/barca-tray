function App(): React.JSX.Element {
  const handleTestNotification = async (): Promise<void> => {
    await window.api.sendTestNotification()
  }

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-950/80 border border-blue-800/50 px-3 py-1 text-xs font-medium text-blue-300">
          FC Barcelona • Windows 11 Tray
        </div>

        <h1 className="text-2xl font-bold tracking-tight">Barca Tray</h1>

        <p className="text-sm text-slate-400">
          Спробуй закрити це вікно хрестиком — додаток сховається у системний трей, а не
          завершиться.
        </p>

        <button
          onClick={handleTestNotification}
          className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#004D98] to-[#A50044] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 active:scale-[0.98]"
        >
          Надіслати тестове сповіщення
        </button>
      </div>
    </div>
  )
}

export default App
