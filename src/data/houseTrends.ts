export const houseOneReadings = {
  temp: [26.2, 26, 25.8, 25.6, 25.5, 25.7, 26, 26.5, 27, 27.5, 27.9, 28.2, 28.5],
  hum: [68, 69, 70, 71, 70, 69, 68, 67, 66, 65, 64.5, 64, 64],
  snd: [30, 28, 27, 28, 30, 34, 38, 42, 45, 41, 40, 38, 42],
  mov: [20, 18, 17, 18, 25, 35, 48, 60, 72, 66, 60, 56, 58],
}

export function trendPath(values: number[], x: (index: number) => number, y: (value: number) => number) {
  return values.map((value, i) => {
    const endY = y(value).toFixed(1)
    if (i === 0) return `M${x(0)} ${endY}`
    const midX = ((x(i - 1) + x(i)) / 2).toFixed(1)
    return `C${midX} ${y(values[i - 1]).toFixed(1)} ${midX} ${endY} ${x(i).toFixed(1)} ${endY}`
  }).join('')
}
