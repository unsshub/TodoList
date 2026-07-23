import { render, screen, within, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../lib/auth'
import { WeeklyView } from '../components/WeeklyView'

const mocks = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockFrom: vi.fn(),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getSession: mocks.mockGetSession,
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
    from: mocks.mockFrom,
  }),
}))

function mockTasksSelect(data: unknown[] = []) {
  const eq = vi.fn().mockResolvedValue({ data, error: null })
  const lte = vi.fn().mockReturnValue({ eq })
  const gte = vi.fn().mockReturnValue({ lte })
  return vi.fn().mockReturnValue({ gte })
}

function mockProfile() {
  const single = vi.fn().mockResolvedValue({ data: { accent_color: 'blue' }, error: null })
  const eq = vi.fn().mockReturnValue({ single })
  return vi.fn().mockReturnValue({ eq })
}

function renderWeeklyView() {
  mocks.mockGetSession.mockResolvedValue({
    data: { session: { user: { id: 'user-1', email: 'test@test.com' } } },
    error: null,
  })

  return render(
    <MemoryRouter initialEntries={['/']}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<WeeklyView />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('WeeklyView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders 7 day sections with Today and Tomorrow headers', async () => {
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockTasksSelect() : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    expect(await screen.findByText('Today')).toBeInTheDocument()
    expect(screen.getByText('Tomorrow')).toBeInTheDocument()

    const columns = screen.getAllByRole('region')
    expect(columns).toHaveLength(7)
  })

  it('shows No tasks placeholder in each empty day section', async () => {
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockTasksSelect() : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const placeholders = await screen.findAllByText('No tasks')
    expect(placeholders).toHaveLength(7)
  })

  it('places tasks in the correct day section', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Task today', date: today, position: 0, created_at: new Date().toISOString(), done_at: null }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? vi.fn().mockReturnValue({ gte: tasksGte }) : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    expect(await within(todayColumn).findByText('Task today')).toBeInTheDocument()
  })

  it('toggles a task done and shows strikethrough', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: null }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    const mockSelectFn = vi.fn().mockReturnValue({ gte: tasksGte })
    const mockUpdateEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockUpdateEq })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelectFn : table === 'user_profiles' ? mockProfile() : vi.fn(),
      update: table === 'tasks' ? mockUpdate : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    expect(await within(todayColumn).findByText('Buy milk')).toBeInTheDocument()

    const checkbox = within(todayColumn).getByRole('checkbox', { name: /mark as done/i })
    await userEvent.click(checkbox)

    expect(mockUpdate).toHaveBeenCalled()
    expect(within(todayColumn).getByText('Buy milk')).toHaveClass('line-through')
  })

  it('deletes a task', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: null }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    const mockSelectFn = vi.fn().mockReturnValue({ gte: tasksGte })
    const mockDeleteEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockDelete = vi.fn().mockReturnValue({ eq: mockDeleteEq })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelectFn : table === 'user_profiles' ? mockProfile() : vi.fn(),
      delete: table === 'tasks' ? mockDelete : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    expect(await within(todayColumn).findByText('Buy milk')).toBeInTheDocument()

    const deleteBtn = within(todayColumn).getByRole('button', { name: /delete task/i })
    await userEvent.click(deleteBtn)

    expect(mockDelete).toHaveBeenCalled()
    expect(within(todayColumn).queryByText('Buy milk')).not.toBeInTheDocument()
  })

  it('moves a task to a different day on drop', async () => {
    const today = new Date().toISOString().split('T')[0]
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
    const task = { id: '1', title: 'Move me', date: today, position: 0, created_at: new Date().toISOString(), done_at: null }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    const mockUpdateEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockUpdateEq })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? vi.fn().mockReturnValue({ gte: tasksGte }) : table === 'user_profiles' ? mockProfile() : vi.fn(),
      update: table === 'tasks' ? mockUpdate : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const tomorrowColumn = screen.getByRole('region', { name: 'Tomorrow' })

    const checkbox = await within(todayColumn).findByRole('checkbox')
    const taskCardDiv = checkbox.closest('[draggable]') || checkbox.parentElement!

    const dt = {
      setData: vi.fn(),
      getData: vi.fn().mockReturnValue('1'),
      types: [],
      clearData: vi.fn(),
      setDragImage: vi.fn(),
      effectAllowed: '',
    }

    const dragStart = new Event('dragstart', { bubbles: true, cancelable: true })
    Object.defineProperty(dragStart, 'dataTransfer', { value: dt })
    taskCardDiv.dispatchEvent(dragStart)

    expect(dt.setData).toHaveBeenCalledWith('text/plain', '1')

    const dragOver = new Event('dragover', { bubbles: true, cancelable: true })
    Object.defineProperty(dragOver, 'dataTransfer', { value: dt })
    tomorrowColumn.dispatchEvent(dragOver)

    const drop = new Event('drop', { bubbles: true, cancelable: true })
    Object.defineProperty(drop, 'dataTransfer', { value: dt })
    tomorrowColumn.dispatchEvent(drop)

    expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ date: tomorrow }))
  })

  it('reorders a task within the same day on drop', async () => {
    const today = new Date().toISOString().split('T')[0]
    const tasks = [
      { id: '1', title: 'First', date: today, position: 0, created_at: new Date().toISOString(), done_at: null },
      { id: '2', title: 'Second', date: today, position: 10, created_at: new Date().toISOString(), done_at: null },
    ]
    const tasksEq = vi.fn().mockResolvedValue({ data: tasks, error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    const mockUpdateEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockUpdateEq })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? vi.fn().mockReturnValue({ gte: tasksGte }) : table === 'user_profiles' ? mockProfile() : vi.fn(),
      update: table === 'tasks' ? mockUpdate : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const firstCard = await within(todayColumn).findByText('First')
    const taskCardDiv = firstCard.closest('[draggable]')!

    const secondCard = await within(todayColumn).findByText('Second')
    const secondCardDiv = secondCard.closest('[draggable]')!

    const dt = {
      setData: vi.fn(),
      getData: vi.fn().mockReturnValue('1'),
      types: [],
      clearData: vi.fn(),
      setDragImage: vi.fn(),
      effectAllowed: '',
    }

    const dragStart = new Event('dragstart', { bubbles: true, cancelable: true })
    Object.defineProperty(dragStart, 'dataTransfer', { value: dt })
    taskCardDiv.dispatchEvent(dragStart)

    const drop = new Event('drop', { bubbles: true, cancelable: true })
    Object.defineProperty(drop, 'dataTransfer', { value: dt })
    secondCardDiv.dispatchEvent(drop)

    expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ date: today, position: expect.any(Number) }))
  })

  it('renders a single add-task form at the top with input, date picker, and button', async () => {
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockTasksSelect() : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const input = screen.getByPlaceholderText(/add task/i)
    expect(input).toBeInTheDocument()

    const datePicker = screen.getByDisplayValue(new Date().toISOString().split('T')[0])
    expect(datePicker).toBeInTheDocument()
    expect(datePicker).toHaveAttribute('type', 'date')

    const addButton = screen.getByRole('button', { name: /add task/i })
    expect(addButton).toBeInTheDocument()
  })

  it('creates a task on form submit with the selected date', async () => {
    const today = new Date().toISOString().split('T')[0]
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
    const newTask = { id: 'new-1', title: 'Buy milk', date: tomorrow, position: 0, created_at: new Date().toISOString(), done_at: null }
    const mockSingle = vi.fn().mockResolvedValue({ data: newTask, error: null })
    const mockSelectOnInsert = vi.fn().mockReturnValue({ single: mockSingle })
    const mockInsert = vi.fn().mockReturnValue({ select: mockSelectOnInsert })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockTasksSelect() : table === 'user_profiles' ? mockProfile() : vi.fn(),
      insert: table === 'tasks' ? mockInsert : vi.fn(),
    }))

    renderWeeklyView()

    const input = screen.getByPlaceholderText(/add task/i)
    const datePicker = screen.getByDisplayValue(today)
    const addButton = screen.getByRole('button', { name: /add task/i })

    await userEvent.type(input, 'Buy milk')
    await userEvent.clear(datePicker)
    await userEvent.type(datePicker, tomorrow)
    await userEvent.click(addButton)

    expect(mockInsert).toHaveBeenCalledWith({
      title: 'Buy milk',
      date: tomorrow,
      user_id: 'user-1',
      position: 0,
    })
    const tomorrowColumn = screen.getByRole('region', { name: 'Tomorrow' })
    expect(await within(tomorrowColumn).findByText('Buy milk')).toBeInTheDocument()
  })

  it('expands a task card on click to show notes textarea', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: null, notes: 'Get 2% milk' }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    const mockSelectFn = vi.fn().mockReturnValue({ gte: tasksGte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelectFn : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const title = await within(todayColumn).findByText('Buy milk')
    const card = title.closest('[data-task-id]')!
    await userEvent.click(card)

    const textarea = within(todayColumn).getByRole('textbox')
    expect(textarea).toHaveValue('Get 2% milk')
  })

  it('expands a task card without notes to show empty textarea', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: null, notes: null }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    const mockSelectFn = vi.fn().mockReturnValue({ gte: tasksGte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelectFn : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const title = await within(todayColumn).findByText('Buy milk')
    const card = title.closest('[data-task-id]')!
    await userEvent.click(card)

    const textarea = within(todayColumn).getByRole('textbox')
    expect(textarea).toHaveValue('')
  })

  it('saves notes on blur', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: null, notes: '' }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    const mockSelectFn = vi.fn().mockReturnValue({ gte: tasksGte })
    const mockUpdateEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockUpdateEq })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelectFn : table === 'user_profiles' ? mockProfile() : vi.fn(),
      update: table === 'tasks' ? mockUpdate : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const title = await within(todayColumn).findByText('Buy milk')
    const card = title.closest('[data-task-id]')!
    await userEvent.click(card)

    const textarea = within(todayColumn).getByRole('textbox') as HTMLTextAreaElement
    fireEvent.change(textarea, { target: { value: 'New notes content' } })
    fireEvent.blur(textarea)

    expect(mockUpdate).toHaveBeenCalledWith({ notes: 'New notes content' })
  })

  it('collapses an expanded task when dragged', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: null, notes: 'Some notes' }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? vi.fn().mockReturnValue({ gte: tasksGte }) : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const title = await within(todayColumn).findByText('Buy milk')
    const card = title.closest('[draggable]')!

    await userEvent.click(card)
    expect(within(todayColumn).getByRole('textbox')).toBeInTheDocument()

    const dt = { setData: vi.fn(), getData: vi.fn(), types: [], clearData: vi.fn(), setDragImage: vi.fn(), effectAllowed: '' }
    const dragStart = new Event('dragstart', { bubbles: true, cancelable: true })
    Object.defineProperty(dragStart, 'dataTransfer', { value: dt })
    card.dispatchEvent(dragStart)

    await waitFor(() => {
      expect(within(todayColumn).queryByRole('textbox')).not.toBeInTheDocument()
    })
  })

  it('keeps the card expanded when clicking inside the notes textarea', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: null, notes: 'Some notes' }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? vi.fn().mockReturnValue({ gte: tasksGte }) : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const title = await within(todayColumn).findByText('Buy milk')
    const card = title.closest('[data-task-id]')!
    await userEvent.click(card)

    const textarea = within(todayColumn).getByRole('textbox')
    await userEvent.click(textarea)

    expect(within(todayColumn).getByRole('textbox')).toBeInTheDocument()
  })

  it('shows a collapsed indicator on tasks with notes', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: null, notes: 'Some notes' }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? vi.fn().mockReturnValue({ gte: tasksGte }) : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const indicator = await within(todayColumn).findByLabelText('Has notes')
    expect(indicator).toBeInTheDocument()
  })

  it('does not expand a done task on click', async () => {
    const today = new Date().toISOString().split('T')[0]
    const task = { id: '1', title: 'Buy milk', date: today, position: 0, created_at: new Date().toISOString(), done_at: new Date().toISOString(), notes: 'Some notes' }
    const tasksEq = vi.fn().mockResolvedValue({ data: [task], error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? vi.fn().mockReturnValue({ gte: tasksGte }) : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    const title = await within(todayColumn).findByText('Buy milk')
    await userEvent.click(title)

    expect(within(todayColumn).queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('displays open tasks before done tasks', async () => {
    const today = new Date().toISOString().split('T')[0]
    const tasks = [
      { id: '1', title: 'Done task', date: today, position: 0, created_at: new Date().toISOString(), done_at: new Date().toISOString() },
      { id: '2', title: 'Open task', date: today, position: 0, created_at: new Date().toISOString(), done_at: null },
    ]
    const tasksEq = vi.fn().mockResolvedValue({ data: tasks, error: null })
    const tasksLte = vi.fn().mockReturnValue({ eq: tasksEq })
    const tasksGte = vi.fn().mockReturnValue({ lte: tasksLte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? vi.fn().mockReturnValue({ gte: tasksGte }) : table === 'user_profiles' ? mockProfile() : vi.fn(),
    }))

    renderWeeklyView()

    const todayColumn = await screen.findByRole('region', { name: 'Today' })
    await within(todayColumn).findByText('Open task')
    const items = within(todayColumn).getAllByText(/Open task|Done task/)
    expect(items[0]).toHaveTextContent('Open task')
    expect(items[1]).toHaveTextContent('Done task')
  })
})
