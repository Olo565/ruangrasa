(() => {
    const partsFor = (date = new Date()) => Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(date).map(({ type, value }) => [type, value]));

    const jakartaDate = (date = new Date()) => {
        const parts = partsFor(date);
        return `${parts.year}-${parts.month}-${parts.day}`;
    };

    const nextMidnight = (date = new Date()) => {
        const parts = partsFor(date);
        const elapsed = Number(parts.hour) * 3600 + Number(parts.minute) * 60 + Number(parts.second);
        return date.getTime() + (86400 - elapsed) * 1000;
    };

    globalThis.RRCalendarClock = { jakartaDate, nextMidnight };
})();
