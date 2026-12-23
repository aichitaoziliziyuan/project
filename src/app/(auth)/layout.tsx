export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream lg:bg-[#f6efe4]">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 pb-10 pt-16 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-10 lg:py-16">
        <div className="mb-10 flex flex-col items-center gap-4 lg:mb-0 lg:items-start lg:gap-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-primary text-white shadow-xl shadow-primary/25 lg:h-24 lg:w-24">
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10 lg:h-12 lg:w-12">
              <path d="M12 20.5s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3.3c0 5.5-7.5 10.2-7.5 10.2Z" />
            </svg>
          </div>
          <div className="text-center lg:text-left">
            <h1 className="text-2xl font-bold tracking-wide text-ink lg:text-4xl">宝宝成长记</h1>
            <p className="mt-2 text-sm text-muted lg:mt-4 lg:text-base">温暖记录每一餐，家人一起守护成长</p>
            <p className="mt-5 hidden text-sm leading-relaxed text-muted lg:block">
              亲喂、瓶喂、辅食、睡眠与排便，一键轻松记录；
              <br />
              家人共享同一份成长档案，手机、平板和电脑都能用。
            </p>
          </div>
        </div>

        <div className="rounded-[28px] border border-line bg-white p-6 shadow-[0_8px_30px_rgba(233,138,107,0.08)] lg:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
