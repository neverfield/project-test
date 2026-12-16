import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterList';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import {
  alpha,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Snackbar,
  Stack,
  Typography
} from '@mui/material';
import {
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent
} from 'react';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/routeAnimations';
import { dismissNotification } from '../../../core/notifications/notificationsSlice';
import { useNotifications } from '../../../core/notifications/useNotifications';
import { useAppDispatch, useAppSelector } from '../../../core/store/hooks';
import { BigInput, BigInputAction } from '../../../shared/big-input';
import {
  selectRemoveDoneTodosDisabled,
  selectTodos,
  selectTodosFilter,
  todosAdd,
  todosFilter,
  todosRemoveDone,
  todosToggle,
  type Todo,
  type TodosFilter
} from './todosSlice';

interface FilterOption {
  value: TodosFilter;
  labelKey: string;
  icon: ReactNode;
}

const FILTER_OPTIONS: ReadonlyArray<FilterOption> = [
  {
    value: 'ALL',
    labelKey: 'anms.examples.todos.filter.all',
    icon: <FormatListBulletedIcon fontSize="small" />
  },
  {
    value: 'DONE',
    labelKey: 'anms.examples.todos.filter.done',
    icon: <CheckIcon fontSize="small" />
  },
  {
    value: 'ACTIVE',
    labelKey: 'anms.examples.todos.filter.active',
    icon: <CheckBoxOutlineBlankIcon fontSize="small" />
  }
];

interface UndoNotice {
  id: number;
  message: string;
  todo: Todo;
}

export default function TodosPage() {
  const { t } = useTranslation(['examples', 'main']);
  const dispatch = useAppDispatch();
  const notifications = useNotifications();

  const todos = useAppSelector(selectTodos);
  const filter = useAppSelector(selectTodosFilter);
  const removeDoneDisabled = useAppSelector(selectRemoveDoneTodosDisabled);

  const [newTodo, setNewTodo] = useState('');
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [undoNotice, setUndoNotice] = useState<UndoNotice | null>(null);
  const undoIdRef = useRef(0);

  const isAddTodoDisabled = newTodo.length < 4;
  const filterMenuOpen = Boolean(filterAnchor);

  const handleNewTodoClear = () => {
    setNewTodo('');
  };

  const handleAddTodo = () => {
    if (isAddTodoDisabled) {
      return;
    }
    const name = newTodo;
    dispatch(todosAdd(name));
    setUndoNotice(null);
    notifications.info(t('anms.examples.todos.added.notification', { name }));
    setNewTodo('');
  };

  const handleToggleTodo = (todo: Todo) => {
    dispatch(todosToggle({ id: todo.id }));
    dispatch(dismissNotification());

    const newStatus = t(
      `anms.examples.todos.filter.${todo.done ? 'active' : 'done'}`
    );
    const toggledMessage = t('anms.examples.todos.toggle.notification', {
      name: todo.name
    });

    undoIdRef.current += 1;
    setUndoNotice({
      id: undoIdRef.current,
      message: `${toggledMessage} ${newStatus}`,
      todo
    });
  };

  const handleRemoveDoneTodos = () => {
    dispatch(todosRemoveDone());
    setUndoNotice(null);
    notifications.info(t('anms.examples.todos.remove.notification'));
  };

  const handleFilterTodos = (nextFilter: TodosFilter) => {
    setFilterAnchor(null);
    dispatch(todosFilter({ filter: nextFilter }));
    setUndoNotice(null);
    const filterToMessage = t('anms.examples.todos.filter.notification');
    const filterMessage = t(
      `anms.examples.todos.filter.${nextFilter.toLowerCase()}`
    );
    notifications.info(`${filterToMessage} ${filterMessage}`);
  };

  const handleFilterMenuOpen = (event: MouseEvent<HTMLButtonElement>) => {
    setFilterAnchor(event.currentTarget);
  };

  const handleFilterMenuClose = () => {
    setFilterAnchor(null);
  };

  const handleUndoSnackbarClose = (
    _event?: SyntheticEvent | Event | null,
    reason?: string
  ) => {
    if (reason === 'clickaway') {
      return;
    }
    setUndoNotice(null);
  };

  const filterSummary = (() => {
    const prefix = t('anms.examples.todos.filter.description');
    if (todos.length === 0) {
      return `${prefix} ${t('anms.examples.todos.filter.none')} ${t('anms.examples.todos.filter.items')}`;
    }
    if (todos.length === 1) {
      return `${prefix} ${t('anms.examples.todos.filter.one')} ${t('anms.examples.todos.filter.item')}`;
    }
    return `${prefix} ${String(todos.length)} ${t('anms.examples.todos.filter.items')}`;
  })();

  return (
    <Box data-testid="todos-page">
      <Box
        sx={{
          maxWidth: 720,
          mx: 'auto',
          mt: 2,
          mb: 5
        }}
      >
        <BigInput
          placeholder={t('anms.examples.todos.input')}
          value={newTodo}
          onChange={setNewTodo}
          onEnter={() => {
            if (!isAddTodoDisabled) {
              handleAddTodo();
            }
          }}
          onEscape={handleNewTodoClear}
        >
          <BigInputAction
            icon={<AddIcon />}
            color="secondary"
            disabled={isAddTodoDisabled}
            tooltip={t('anms.examples.todos.tooltip.add')}
            tooltipPlacement="left"
            onAction={handleAddTodo}
          />
          <BigInputAction
            icon={<DeleteIcon />}
            color="error"
            disabled={removeDoneDisabled}
            tooltip={t('anms.examples.todos.tooltip.remove')}
            tooltipPlacement="right"
            onAction={handleRemoveDoneTodos}
          />
        </BigInput>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '6fr 5fr' },
          gap: { xs: 4, md: 6 },
          alignItems: 'start'
        }}
      >
        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
              mb: 2
            }}
          >
            <Typography
              variant="h5"
              component="h2"
              sx={{ flex: '1 1 auto', fontWeight: 500 }}
            >
              {t('anms.examples.todos.list')}
            </Typography>

            <Chip
              label={filterSummary}
              size="small"
              variant="outlined"
              data-testid="todos-filter-info"
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            />

            <IconButton
              aria-label="Filter todos"
              aria-controls={filterMenuOpen ? 'todos-filter-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={filterMenuOpen ? 'true' : undefined}
              onClick={handleFilterMenuOpen}
              data-testid="todos-filter-button"
            >
              <FilterListIcon />
            </IconButton>

            <Menu
              id="todos-filter-menu"
              anchorEl={filterAnchor}
              open={filterMenuOpen}
              onClose={handleFilterMenuClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              {FILTER_OPTIONS.map((option) => (
                <MenuItem
                  key={option.value}
                  selected={filter === option.value}
                  data-testid={`todos-filter-${option.value.toLowerCase()}`}
                  onClick={() => {
                    handleFilterTodos(option.value);
                  }}
                  sx={{
                    '&.Mui-selected': {
                      bgcolor: 'secondary.main',
                      color: 'secondary.contrastText',
                      '&:hover': {
                        bgcolor: 'secondary.dark'
                      },
                      '& .MuiListItemIcon-root': {
                        color: 'inherit'
                      }
                    }
                  }}
                >
                  <ListItemIcon>{option.icon}</ListItemIcon>
                  <ListItemText>{t(option.labelKey)}</ListItemText>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          <Stack spacing={1.25} data-testid="todos-list">
            {todos.map((todo) => (
              <Card
                key={todo.id}
                data-testid="todo-item"
                className={`todo ${ROUTE_ANIMATIONS_ELEMENTS}`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  px: 1.5,
                  py: 1,
                  gap: 1.5
                }}
              >
                <Checkbox
                  checked={todo.done}
                  onChange={() => {
                    handleToggleTodo(todo);
                  }}
                  slotProps={{
                    input: {
                      'aria-label': todo.name
                    }
                  }}
                />
                <Typography
                  component="span"
                  data-testid="todo-label"
                  onClick={() => {
                    handleToggleTodo(todo);
                  }}
                  sx={{
                    cursor: 'pointer',
                    flex: 1,
                    textDecoration: todo.done ? 'line-through' : 'none',
                    opacity: todo.done ? 0.5 : 1,
                    userSelect: 'none'
                  }}
                >
                  {todo.name}
                </Typography>
              </Card>
            ))}
          </Stack>
        </Box>

        <Box className={ROUTE_ANIMATIONS_ELEMENTS}>
          <Typography
            variant="h5"
            component="h2"
            sx={{ fontWeight: 500, mb: 2 }}
          >
            {t('anms.examples.todos.example')}
          </Typography>
          <Stack spacing={2}>
            <Typography variant="body1" color="text.secondary">
              {t('anms.examples.todos.text1')}{' '}
              <Box
                component="code"
                sx={(theme) => ({
                  px: 0.75,
                  py: 0.25,
                  borderRadius: 0.75,
                  bgcolor:
                    theme.palette.mode === 'dark'
                      ? alpha(theme.palette.common.white, 0.08)
                      : alpha(theme.palette.common.black, 0.06)
                })}
              >
                {t('anms.examples.todos.text2')}
              </Box>{' '}
              {t('anms.examples.todos.text3')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('anms.examples.todos.text4')}{' '}
              <Box
                component="code"
                sx={(theme) => ({
                  px: 0.75,
                  py: 0.25,
                  borderRadius: 0.75,
                  bgcolor:
                    theme.palette.mode === 'dark'
                      ? alpha(theme.palette.common.white, 0.08)
                      : alpha(theme.palette.common.black, 0.06)
                })}
              >
                Redux Toolkit
              </Box>{' '}
              {t('anms.examples.todos.text5')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('anms.examples.todos.text6')}
            </Typography>
          </Stack>
        </Box>
      </Box>

      <Snackbar
        key={undoNotice?.id}
        open={Boolean(undoNotice)}
        autoHideDuration={2500}
        onClose={handleUndoSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        data-testid="todos-undo-snackbar"
        message={undoNotice?.message}
        action={
          undoNotice ? (
            <Button
              color="secondary"
              variant="contained"
              size="small"
              onClick={() => {
                const target = undoNotice.todo;
                handleToggleTodo({ ...target, done: !target.done });
              }}
            >
              {t('anms.examples.todos.undo')}
            </Button>
          ) : null
        }
      />
    </Box>
  );
}
