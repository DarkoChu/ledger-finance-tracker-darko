package com.ledger.common;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** A named period (daily, weekly, monthly, yearly, all) and the chart buckets that go with it. */
public record Period(String name, LocalDate from, LocalDate to) {

    public static final String ALL = "all";

    public boolean contains(LocalDate date) {
        return (from == null || !date.isBefore(from)) && (to == null || !date.isAfter(to));
    }

    /** Resolves a period name against today's date. Unknown names fall back to monthly. */
    public static Period resolve(String name, LocalDate today) {
        return switch (name == null ? "monthly" : name.toLowerCase(Locale.ROOT)) {
            case "daily" -> new Period("daily", today, today);
            case "weekly" -> new Period("weekly", today.minusDays(6), today);
            case "yearly" -> new Period("yearly", today.withDayOfYear(1), today.withDayOfYear(today.lengthOfYear()));
            case ALL -> new Period(ALL, null, null);
            default -> new Period("monthly", today.withDayOfMonth(1), today.withDayOfMonth(today.lengthOfMonth()));
        };
    }

    /** Chart buckets for this period. Each bucket is a date range with a label. */
    public List<Bucket> buckets(LocalDate today) {
        List<Bucket> out = new ArrayList<>();
        switch (name) {
            case "daily" -> {
                for (int i = 6; i >= 0; i--) {
                    LocalDate d = today.minusDays(i);
                    out.add(new Bucket(d.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH), d, d));
                }
            }
            case "weekly" -> {
                for (int i = 7; i >= 0; i--) {
                    LocalDate to = today.minusDays(7L * i);
                    LocalDate from = to.minusDays(6);
                    out.add(new Bucket(from.getDayOfMonth() + " " + from.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH), from, to));
                }
            }
            case "yearly" -> {
                for (int y = today.getYear() - 2; y <= today.getYear(); y++) {
                    out.add(new Bucket(String.valueOf(y), LocalDate.of(y, 1, 1), LocalDate.of(y, 12, 31)));
                }
            }
            case ALL -> {
                for (int y = today.getYear() - 2; y <= today.getYear(); y++) {
                    out.add(new Bucket(String.valueOf(y), LocalDate.of(y, 1, 1), LocalDate.of(y, 12, 31)));
                }
            }
            default -> {
                LocalDate first = today.withDayOfMonth(1);
                for (int i = 5; i >= 0; i--) {
                    LocalDate m = first.minusMonths(i);
                    out.add(new Bucket(m.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH), m, m.withDayOfMonth(m.lengthOfMonth())));
                }
            }
        }
        return out;
    }

    public record Bucket(String label, LocalDate from, LocalDate to) {
        public boolean contains(LocalDate date) {
            return !date.isBefore(from) && !date.isAfter(to);
        }
    }
}
