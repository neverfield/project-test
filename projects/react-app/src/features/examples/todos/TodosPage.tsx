import {
  faCheck,
  faFilter,
  faPlus,
  faSquare,
  faTasks,
  faTrash
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';
import {
  notifyInfo,
  showNotification
} from '../../../core/notifications/notificationsSlice';
import { useAppDispatch, useAppSelector } from '../../../core/store/hooks';
import { BigInput } from '../../../shared/BigInput';
import { BigInputAction } from '../../../shared/BigInputAction';
import {
  addTodo,
  filterTodos,
  removeDoneTodos,
  selectFilteredTodos,
  selectRemoveDoneTodosDisabled,
  selectTodosFilter,
  toggleTodo
} from './todosSlice';
import type { Todo, TodosFilter } from './todosSlice';

export function TodosPage() {
  const dispatch = useAppDispatch();
  const todos = useAppSelector(selectFilteredTodos);
  const filter = useAppSelector(selectTodosFilter);
  const removeDoneDisabled = useAppSelector(selectRemoveDoneTodosDisabled);
  const theme = useTheme();
  const { t } = useTranslation();

  const [newTodo, setNewTodo] = useState('');
  const [filterMenuAnchor, setFilterMenuAnchor] = useState<HTMLElement | null>(
    null
  );

  const isAddTodoDisabled = newTodo.length < 4;

  const handleAddTodo = () => {
    if (isAddTodoDisabled) {
      return;
    }
    dispatch(addTodo(newTodo));
    const addedMessage = t('anms.examples.todos.added.notification', {
      name: newTodo
    });
    dispatch(notifyInfo(addedMessage));
    setNewTodo('');
  };

  const handleToggleTodo = (todo: Todo) => {
    dispatch(toggleTodo({ id: todo.id }));
    const newStatus = t(
      `anms.examples.todos.filter.${todo.done ? 'active' : 'done'}`
    );
    const undo = t('anms.examples.todos.undo');
    const toggledMessage = t('anms.examples.todos.toggle.notification', {
      name: todo.name
    });
    dispatch(
      showNotification({
        message: `${toggledMessage} ${newStatus}`,
        severity: 'default',
        duration: 2500,
        panelClass: 'todos-notification-overlay',
        actionLabel: undo,
        action: {
          type: 'UNDO_TODO_TOGGLE',
          todoId: todo.id,
          todoName: todo.name,
          revertedDone: todo.done
        }
      })
    );
  };

  const handleRemoveDoneTodos = () => {
    dispatch(removeDoneTodos());
    const removedMessage = t('anms.examples.todos.remove.notification');
    dispatch(notifyInfo(removedMessage));
  };

  const handleFilterTodos = (nextFilter: TodosFilter) => {
    setFilterMenuAnchor(null);
    dispatch(filterTodos({ filter: nextFilter }));
    const filterToMessage = t('anms.examples.todos.filter.notification');
    const filterMessage = t(
      `anms.examples.todos.filter.${nextFilter.toLowerCase()}`
    );
    dispatch(notifyInfo(`${filterToMessage} ${filterMessage}`));
  };

  const getDisplayCountLabel = (count: number): string => {
    const prefix = t('anms.examples.todos.filter.description');
    if (count === 0) {
      return `${prefix} ${t('anms.examples.todos.filter.none')} ${t('anms.examples.todos.filter.items')}`;
    }
    if (count === 1) {
      return `${prefix} ${t('anms.examples.todos.filter.one')} ${t('anms.examples.todos.filter.item')}`;
    }
    return `${prefix} ${count} ${t('anms.examples.todos.filter.items')}`;
  };

  const filterOptions: readonly {
    value: TodosFilter;
    labelKey: string;
    icon: typeof faTasks;
  }[] = [
    { value: 'ALL', labelKey: 'anms.examples.todos.filter.all', icon: faTasks },
    {
      value: 'DONE',
      labelKey: 'anms.examples.todos.filter.done',
      icon: faCheck
    },
    {
      value: 'ACTIVE',
      labelKey: 'anms.examples.todos.filter.active',
      icon: faSquare
    }
  ];

  return (
    <Container maxWidth="lg">
      <Grid container sx={{ my: 5, justifyContent: 'center' }}>
        <Grid size={{ xs: 12, md: 8 }} className="entry">
          <BigInput
            placeholder={t('anms.examples.todos.input')}
            value={newTodo}
            onChange={setNewTodo}
            onEnter={handleAddTodo}
            onEscape={() => setNewTodo('')}
          >
            <BigInputAction
              faIcon={faPlus}
              color="secondary"
              disabled={isAddTodoDisabled}
              tooltip={t('anms.examples.todos.tooltip.add')}
              tooltipPlacement="left"
              ariaLabel={t('anms.examples.todos.tooltip.add')}
              onAction={handleAddTodo}
            />
            <BigInputAction
              faIcon={faTrash}
              color="error"
              disabled={removeDoneDisabled}
              tooltip={t('anms.examples.todos.tooltip.remove')}
              tooltipPlacement="right"
              ariaLabel={t('anms.examples.todos.tooltip.remove')}
              onAction={handleRemoveDoneTodos}
            />
          </BigInput>
        </Grid>
      </Grid>

      <Grid container spacing={4} sx={{ pb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <RtlBox
            component="h2"
            className="dotos-title"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              mt: 0,
              mb: 2,
              fontSize: '1.5rem',
              fontWeight: 400
            }}
          >
            <Box component="span" sx={{ flex: 1 }}>
              {t('anms.examples.todos.list')}
            </Box>
            <IconButton
              className="todos-filter"
              aria-label="Filter todos"
              onClick={(event) => setFilterMenuAnchor(event.currentTarget)}
              size="small"
            >
              <FontAwesomeIcon icon={faFilter} />
            </IconButton>
            <Menu
              anchorEl={filterMenuAnchor}
              open={Boolean(filterMenuAnchor)}
              onClose={() => setFilterMenuAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              slotProps={{
                paper: { className: 'todos-filter-menu-overlay' }
              }}
            >
              {filterOptions.map((option) => {
                const isActive = filter === option.value;
                return (
                  <MenuItem
                    key={option.value}
                    className={isActive ? 'active' : undefined}
                    onClick={() => handleFilterTodos(option.value)}
                    sx={
                      isActive
                        ? {
                            backgroundColor: theme.palette.secondary.main,
                            color: theme.palette.secondary.contrastText,
                            '&:hover': {
                              backgroundColor: theme.palette.secondary.main,
                              color: theme.palette.secondary.contrastText
                            }
                          }
                        : undefined
                    }
                  >
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 32 }}>
                      <FontAwesomeIcon icon={option.icon} />
                    </ListItemIcon>
                    <span>{t(option.labelKey)}</span>
                  </MenuItem>
                );
              })}
            </Menu>
            <Chip
              className="todos-filter-info"
              label={getDisplayCountLabel(todos.length)}
              disabled
              size="small"
              sx={{
                display: {
                  xs: 'none',
                  sm: 'inline-flex',
                  md: 'none',
                  lg: 'inline-flex'
                },
                fontWeight: 'normal',
                opacity: '1 !important'
              }}
            />
          </RtlBox>

          {todos.map((todo) => (
            <Card
              key={todo.id}
              className={`todo ${ROUTE_ANIMATIONS_ELEMENTS}`}
              sx={{
                display: 'flex',
                alignItems: 'center',
                px: 2,
                py: 1.5,
                mb: 1.25
              }}
            >
              <Checkbox
                className="todo-done"
                checked={todo.done}
                onChange={() => handleToggleTodo(todo)}
                slotProps={{ input: { 'aria-label': todo.name } }}
                sx={{ mr: 1.5, p: 0.5 }}
              />
              <Box
                component="span"
                className={
                  todo.done ? 'todo-label todo-label-done' : 'todo-label'
                }
                onClick={() => handleToggleTodo(todo)}
                sx={{
                  cursor: 'pointer',
                  textDecoration: todo.done ? 'line-through' : 'none',
                  opacity: todo.done ? 0.5 : 1
                }}
              >
                {todo.name}
              </Box>
            </Card>
          ))}
        </Grid>

        <Grid
          size={{ xs: 12, md: 5 }}
          offset={{ md: 1 }}
          className={ROUTE_ANIMATIONS_ELEMENTS}
        >
          <RtlBox>
            <Typography
              variant="h5"
              component="h2"
              sx={{ fontWeight: 400, mb: 2 }}
            >
              {t('anms.examples.todos.example')}
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.todos.text1')}{' '}
              <code>{t('anms.examples.todos.text2')}</code>{' '}
              {t('anms.examples.todos.text3')}
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.todos.text4')} <code>ngrx</code>{' '}
              {t('anms.examples.todos.text5')}
            </Typography>
            <Typography component="p">
              {t('anms.examples.todos.text6')}
            </Typography>
          </RtlBox>
        </Grid>
      </Grid>
    </Container>
  );
}
