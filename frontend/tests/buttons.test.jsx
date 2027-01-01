import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import HoldButton from '../src/components/ui/HoldButton'
import ProgressButton from '../src/components/ui/ProgressButton'

afterEach(cleanup)
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

test('letting go early cancels a hold', async () => {
  const confirm = vi.fn()
  render(<HoldButton duration={200} onConfirm={confirm}>Delete</HoldButton>)
  const button = screen.getByRole('button')
  fireEvent.pointerDown(button)
  await wait(50)
  fireEvent.pointerUp(button)
  await wait(300)
  expect(confirm).not.toHaveBeenCalled()
})

test('holding long enough confirms once', async () => {
  const confirm = vi.fn()
  render(<HoldButton duration={100} onConfirm={confirm}>Delete</HoldButton>)
  fireEvent.pointerDown(screen.getByRole('button'))
  await wait(300)
  expect(confirm).toHaveBeenCalledTimes(1)
})

test('invalid input is reported and nothing is sent', () => {
  const action = vi.fn()
  render(<ProgressButton label="Send" doneLabel="Sent" validate={() => 'Add your name'} action={action} />)
  fireEvent.click(screen.getByRole('button'))
  expect(screen.getByRole('button').textContent).toBe('Add your name')
  expect(action).not.toHaveBeenCalled()
})

test('a finished request shows the done label', async () => {
  render(<ProgressButton label="Send" doneLabel="Sent" action={() => Promise.resolve()} />)
  fireEvent.click(screen.getByRole('button'))
  expect(await screen.findByText('Sent')).toBeTruthy()
})

test('a failed request shows its message', async () => {
  render(<ProgressButton label="Send" doneLabel="Sent" action={() => Promise.reject(new Error('Try again'))} />)
  fireEvent.click(screen.getByRole('button'))
  expect(await screen.findByText('Try again')).toBeTruthy()
})
