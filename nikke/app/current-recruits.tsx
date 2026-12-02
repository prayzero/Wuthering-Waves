"use client";

import { useEffect, useState } from "react";
import schedule from "../public/recruitments.json";

const endFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", month: "long", day: "numeric",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});
const minuteFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", month: "long", day: "numeric",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const dayFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric" });
type RecruitmentBanner = {
  nameKo: string;
  role: string;
  startsAt: string | null;
  startsAfterMaintenanceOn?: string;
  activeConfirmedAt?: string;
  confirmationSource?: string;
  endsAt: string;
  endPrecision?: "minute" | "second";
  source: string;
};

const banners = (schedule.banners as RecruitmentBanner[]).map(banner => ({
  ...banner,
  start: Date.parse(banner.startsAt ?? banner.activeConfirmedAt ?? ""),
  end: Date.parse(banner.endsAt) + 1000,
  maintenanceDay: Date.parse((banner.startsAfterMaintenanceOn ?? "") + "T00:00:00+09:00"),
}));
const transitions = banners.flatMap(banner => [banner.start, banner.end, banner.maintenanceDay]).filter(Number.isFinite);

export default function CurrentRecruits() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let timer: number;
    function update() {
      window.clearTimeout(timer);
      const current = Date.now();
      setNow(current);
      const next = Math.min(...transitions.filter(time => time > current));
      if (Number.isFinite(next)) timer = window.setTimeout(update, Math.min(next - current, 2_147_483_647));
    }
    timer = window.setTimeout(update, 0);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const active = now === null ? [] : banners.filter(banner => banner.start <= now && now < banner.end);
  const upcoming = now === null ? [] : banners.filter(banner => now < banner.end && (now < banner.start || !Number.isFinite(banner.start)));
  return (
    <section className="recruitment" aria-labelledby="recruitment-title">
      <div className="recruitment__body">
        <h2 id="recruitment-title">진행 중 특수 모집</h2>
        {active.length ? (
          <ul>{active.map(banner => (
            <li key={banner.source + banner.nameKo}>
              <div><span className="recruitment__kind">{banner.role}</span><strong>{banner.nameKo}</strong></div>
              <span><time dateTime={banner.endsAt}>{(banner.endPrecision === "minute" ? minuteFormat : endFormat).format(new Date(banner.endsAt))}</time> 종료 (KST)</span>
              <a href={banner.source} target="_blank" rel="noreferrer">공식 공지 ↗</a>
            </li>
          ))}</ul>
        ) : <p>{now === null ? "일정 확인 중" : "현재 확인된 모집이 없습니다."}</p>}
      </div>
      {upcoming.length > 0 && <details className="recruitment__upcoming">
        <summary>예정 모집 {upcoming.length}건</summary>
        <ul>{upcoming.map(banner => (
          <li key={banner.source + banner.nameKo}>
            <strong>{banner.nameKo}</strong>
            <span>{banner.startsAt ? minuteFormat.format(new Date(banner.startsAt)) + " 시작 (KST)"
              : dayFormat.format(banner.maintenanceDay) + " 점검 후" + (now !== null && now >= banner.maintenanceDay ? " · 개시 확인 대기" : "")}</span>
            <a href={banner.source} target="_blank" rel="noreferrer">공식 예고 ↗</a>
          </li>
        ))}</ul>
      </details>}
    </section>
  );
}
