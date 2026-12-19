import { MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'

// A short distance or hold tells a drag from a click or a scroll.
export function useDragSensors() {
  return useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  )
}
