import { useState, useEffect, useMemo } from "react";
import { WidgetType } from "../types";
import { useGridLayoutDispatch } from "./GridLayoutContext";
import { LabelledSelector } from "../components/LabelledSelector";
import { Col, Container, Row } from "react-bootstrap";
import { LabelledTextInput } from "../components/LabelledTextInput";
import { TwoLineWidget } from "../components/TwoLineWidget";

interface ClockWidgetState {
  widgetCode: "clock";
  subText: string;
  fontSize: number;
  clockTimeZone: string;
  separator: string;
  timeFormat: string;
  // старое поле может прилететь из хранилища — описываем как optional,
  // чтобы TS не ругался при нормализации
  seperator?: string;
}

/* ---------- ЧИСТАЯ ФУНКЦИЯ МИГРАЦИИ ---------- */
// Идемпотентна: можно звать сколько угодно раз, не мутирует вход.
export function normalizeClockWidget(raw: any): ClockWidgetState {
  const w: any = { ...raw };
  if (w.seperator !== undefined) {
    if (w.separator === undefined) w.separator = w.seperator;
    delete w.seperator;
  }
  if (w.separator === undefined) w.separator = ":";
  return w as ClockWidgetState;
}

/* ---------- ХУК: нормализация + авто-миграция в хранилище ---------- */
// Возвращает уже «правильный» widget, а если в хранилище лежит старое поле —
// один раз делает dispatch, чтобы запись починилась навсегда.
function useNormalizedClockWidget(widget: any): ClockWidgetState {
  const dispatch = useGridLayoutDispatch();
  const normalized = useMemo(() => normalizeClockWidget(widget), [widget]);

  useEffect(() => {
    if (widget.seperator !== undefined) {
      const { seperator, ...rest } = widget;
      dispatch({
        type: "UPDATE_WIDGET",
        payload: { ...rest, separator: widget.separator ?? seperator },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widget.seperator]);

  return normalized;
}

/* ---------- КОНСТАНТЫ (создаются один раз при загрузке модуля) ---------- */
const TIME_ZONE_OPTIONS = [
  { label: "Local Time", value: "" },
  ...Intl.supportedValuesOf("timeZone").map((tz) => ({
    label: tz.replace(/_/g, " "),
    value: tz,
  })),
];

const SEPARATORS = [
  { label: "None", value: "" },
  { label: "Colon", value: ":" },
  { label: "Dot", value: "." },
  { label: "New Line", value: "\n" },
  { label: "Space", value: " " },
];

const TIME_FORMATS = [
  { label: "12-hour", value: "h:mm" },
  { label: "12-hour with AM/PM", value: "h:mm A" },
  { label: "12-hour (with zeros)", value: "hh:mm" },
  { label: "12-hour with AM/PM (with zeros)", value: "hh:mm A" },
  { label: "24-hour", value: "H:mm" },
  { label: "24-hour (with zeros)", value: "HH:mm" },
];

/* ---------- ФОРМАТИРОВАНИЕ ЧЕРЕЗ Intl ---------- */
function formatClockTime(
  date: Date,
  timeFormat: string,
  separator: string,
  timeZone: string
) {
  const is12Hour = timeFormat.includes("A") || timeFormat.startsWith("h");
  const padHour = timeFormat.startsWith("hh") || timeFormat.startsWith("HH");

  const formatter = new Intl.DateTimeFormat("en-US", {
    hour: padHour ? "2-digit" : "numeric",
    minute: "2-digit",
    hour12: is12Hour,
    timeZone: timeZone || undefined,
  });

  const parts = formatter.formatToParts(date);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "";
  const dayPeriod = parts.find((p) => p.type === "dayPeriod")?.value ?? "";

  let result = `${hour}${separator}${minute}`;
  if (dayPeriod && timeFormat.includes("A")) result += ` ${dayPeriod}`;
  return result;
}

/* ---------- ВИДЖЕТ ---------- */
export const clockWidget: WidgetType = {
  widgetCode: "clock",
  widgetName: "Clock",

  initialState: (): ClockWidgetState => ({
    widgetCode: "clock",
    subText: "",
    fontSize: 4,
    clockTimeZone: "",
    separator: ":",
    timeFormat: "hh:mm A",
  }),

  preview: () => <div style={{ fontSize: "25px" }}>12:34 PM</div>,

  settingsForm: (widget) => {
    const dispatch = useGridLayoutDispatch();
    const w = useNormalizedClockWidget(widget); // ← нормализованный доступ

    return (
      <>
        <Container fluid>
          <Row>
            <Col md={5}>
              <LabelledSelector
                label="Separator"
                options={SEPARATORS}
                value={w.separator}
                onChange={(separator) =>
                  dispatch({ type: "UPDATE_WIDGET", payload: { ...w, separator } })
                }
              />
            </Col>
            <Col md={7}>
              <LabelledSelector
                label="Clock Format"
                options={TIME_FORMATS}
                value={w.timeFormat}
                onChange={(timeFormat) =>
                  dispatch({ type: "UPDATE_WIDGET", payload: { ...w, timeFormat } })
                }
              />
            </Col>
          </Row>
        </Container>

        <LabelledTextInput
          label="Sub Text"
          value={w.subText}
          onChange={(subText) =>
            dispatch({ type: "UPDATE_WIDGET", payload: { ...w, subText } })
          }
        />

        <LabelledSelector
          label="Time Zone"
          options={TIME_ZONE_OPTIONS}
          value={w.clockTimeZone}
          onChange={(value) => {
            const subText = value.split("/").pop()?.replace(/_/g, " ") || "";
            dispatch({
              type: "UPDATE_WIDGET",
              payload: { ...w, clockTimeZone: value, subText },
            });
          }}
        />
      </>
    );
  },

  renderWidget: (widget) => {
    const w = useNormalizedClockWidget(widget); // ← читаем всегда нормализованное

    const [currentTime, setCurrentTime] = useState(new Date());
    useEffect(() => {
      const id = setInterval(() => setCurrentTime(new Date()), 1000);
      return () => clearInterval(id);
    }, []);

    const time = formatClockTime(
      currentTime,
      w.timeFormat,
      w.separator,
      w.clockTimeZone
    );

    return (
      <TwoLineWidget
        text={time}
        subText={w.subText}
        fontSize={w.fontSize}
      />
    );
  },
};
