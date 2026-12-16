import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  alpha,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Divider,
  Fab,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/routeAnimations';
import { useNotifications } from '../../../core/notifications/useNotifications';
import { useAppDispatch, useAppSelector } from '../../../core/store/hooks';
import {
  booksDeleteOne,
  booksUpsertOne,
  generateBookId,
  selectAllBooks,
  selectBookById,
  type Book
} from './booksSlice';

function createEmptyBook(): Book {
  return {
    id: generateBookId(),
    title: '',
    author: '',
    description: ''
  };
}

interface BookTouchedState {
  title: boolean;
  author: boolean;
}

const INITIAL_TOUCHED: BookTouchedState = {
  title: false,
  author: false
};

export default function CrudPage() {
  const { t } = useTranslation(['examples', 'main']);
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const notifications = useNotifications();

  const books = useAppSelector(selectAllBooks);
  const selectedBook = useAppSelector((state) => selectBookById(state, id));

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<Book>(createEmptyBook);
  const [touched, setTouched] = useState<BookTouchedState>(INITIAL_TOUCHED);
  const [submitted, setSubmitted] = useState(false);

  const titleMissing = draft.title.trim().length === 0;
  const authorMissing = draft.author.trim().length === 0;
  const showTitleError = (touched.title || submitted) && titleMissing;
  const showAuthorError = (touched.author || submitted) && authorMissing;

  const handleSelect = (book: Book) => {
    setIsEditing(false);
    setSubmitted(false);
    setTouched(INITIAL_TOUCHED);
    void navigate(`/examples/crud/${book.id}`);
  };

  const handleDeselect = () => {
    setIsEditing(false);
    setSubmitted(false);
    setTouched(INITIAL_TOUCHED);
    void navigate('/examples/crud');
  };

  const handleEdit = (book: Book) => {
    setDraft({ ...book });
    setTouched(INITIAL_TOUCHED);
    setSubmitted(false);
    setIsEditing(true);
  };

  const handleAddNew = () => {
    setDraft(createEmptyBook());
    setTouched(INITIAL_TOUCHED);
    setSubmitted(false);
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    setIsEditing(false);
    setSubmitted(false);
    setTouched(INITIAL_TOUCHED);
  };

  const handleDelete = (book: Book) => {
    dispatch(booksDeleteOne({ id: book.id }));
    setIsEditing(false);
    setSubmitted(false);
    setTouched(INITIAL_TOUCHED);
    notifications.info(
      `${t('anms.examples.crud.tooltip.delete')}: ${book.title}`
    );
    void navigate('/examples/crud');
  };

  const handleSave = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (titleMissing || authorMissing) {
      return;
    }

    const savedBook: Book = {
      id: draft.id,
      title: draft.title.trim(),
      author: draft.author.trim(),
      description: draft.description.trim()
    };

    dispatch(booksUpsertOne({ book: savedBook }));
    setIsEditing(false);
    setSubmitted(false);
    setTouched(INITIAL_TOUCHED);
    notifications.success(
      `${t('anms.examples.crud.save')}: ${savedBook.title}`
    );
    void navigate(`/examples/crud/${savedBook.id}`);
  };

  return (
    <Box data-testid="crud-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.examples.crud.title')}
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 4,
          alignItems: 'start'
        }}
      >
        <Box>
          <Typography
            variant="h5"
            component="h2"
            sx={{ fontWeight: 500, mb: 2 }}
          >
            {t('anms.examples.crud.subtitle1')}
          </Typography>

          <Stack spacing={1.5} data-testid="crud-book-list">
            {books.map((book) => {
              const isSelected = selectedBook?.id === book.id;
              return (
                <Card
                  key={book.id}
                  data-book-id={book.id}
                  className={ROUTE_ANIMATIONS_ELEMENTS}
                  variant="outlined"
                  sx={(theme) => ({
                    borderColor: isSelected
                      ? theme.palette.primary.main
                      : theme.palette.divider,
                    borderWidth: isSelected ? 2 : 1
                  })}
                >
                  <CardActionArea
                    data-testid="crud-book-card"
                    onClick={() => {
                      handleSelect(book);
                    }}
                  >
                    <CardContent>
                      <Typography variant="h6" component="h3">
                        {book.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {book.author}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              );
            })}
          </Stack>

          {books.length === 0 ? (
            <Typography
              variant="body1"
              color="text.secondary"
              data-testid="crud-empty-state"
              sx={{ my: 2 }}
            >
              {t('anms.examples.crud.empty')}
            </Typography>
          ) : null}

          {!isEditing ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Tooltip title={t('anms.examples.crud.add')}>
                <Fab
                  color="primary"
                  aria-label={t('anms.examples.crud.add')}
                  data-testid="crud-add-button"
                  className={ROUTE_ANIMATIONS_ELEMENTS}
                  onClick={handleAddNew}
                >
                  <AddIcon />
                </Fab>
              </Tooltip>
            </Box>
          ) : null}
        </Box>

        <Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2
            }}
          >
            <Typography variant="h5" component="h2" sx={{ fontWeight: 500 }}>
              {t('anms.examples.crud.subtitle2')}
            </Typography>

            {selectedBook ? (
              <Stack direction="row" spacing={0.5}>
                {!isEditing ? (
                  <Tooltip
                    title={t('anms.examples.crud.tooltip.edit')}
                    placement="top"
                  >
                    <IconButton
                      color="secondary"
                      aria-label={t('anms.examples.crud.tooltip.edit')}
                      data-testid="crud-edit-button"
                      onClick={() => {
                        handleEdit(selectedBook);
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                ) : null}
                <Tooltip
                  title={t('anms.examples.crud.tooltip.delete')}
                  placement="top"
                >
                  <IconButton
                    color="error"
                    aria-label={t('anms.examples.crud.tooltip.delete')}
                    data-testid="crud-delete-button"
                    onClick={() => {
                      handleDelete(selectedBook);
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip
                  title={t('anms.examples.crud.tooltip.deselect')}
                  placement="top"
                >
                  <IconButton
                    aria-label={t('anms.examples.crud.tooltip.deselect')}
                    data-testid="crud-deselect-button"
                    onClick={handleDeselect}
                  >
                    <CloseIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : null}
          </Box>

          {isEditing ? (
            <Box
              component="form"
              noValidate
              data-testid="crud-book-form"
              className={ROUTE_ANIMATIONS_ELEMENTS}
              onSubmit={handleSave}
            >
              <Stack spacing={2.5}>
                <TextField
                  fullWidth
                  required
                  autoFocus
                  variant="standard"
                  label={t('anms.examples.crud.placeholder1')}
                  value={draft.title}
                  onChange={(event) => {
                    setDraft((prev) => ({
                      ...prev,
                      title: event.target.value
                    }));
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, title: true }));
                  }}
                  error={showTitleError}
                  helperText={
                    showTitleError
                      ? `${t('anms.examples.crud.placeholder1')} ${t('anms.examples.crud.error')}`
                      : ' '
                  }
                  slotProps={{
                    htmlInput: { 'data-testid': 'crud-title-input' }
                  }}
                />

                <TextField
                  fullWidth
                  required
                  variant="standard"
                  label={t('anms.examples.crud.placeholder2')}
                  value={draft.author}
                  onChange={(event) => {
                    setDraft((prev) => ({
                      ...prev,
                      author: event.target.value
                    }));
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, author: true }));
                  }}
                  error={showAuthorError}
                  helperText={
                    showAuthorError
                      ? `${t('anms.examples.crud.placeholder2')} ${t('anms.examples.crud.error')}`
                      : ' '
                  }
                  slotProps={{
                    htmlInput: { 'data-testid': 'crud-author-input' }
                  }}
                />

                <TextField
                  fullWidth
                  multiline
                  rows={5}
                  variant="standard"
                  label={t('anms.examples.crud.placeholder3')}
                  value={draft.description}
                  onChange={(event) => {
                    setDraft((prev) => ({
                      ...prev,
                      description: event.target.value
                    }));
                  }}
                  slotProps={{
                    htmlInput: { 'data-testid': 'crud-description-input' }
                  }}
                />

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    data-testid="crud-save-button"
                  >
                    {t('anms.examples.crud.save')}
                  </Button>
                  <Button
                    type="button"
                    variant="outlined"
                    data-testid="crud-cancel-button"
                    onClick={handleCancelEditing}
                  >
                    {t('anms.examples.crud.cancel')}
                  </Button>
                </Box>
              </Stack>
            </Box>
          ) : selectedBook ? (
            <Box
              data-testid="crud-selected-book"
              className={ROUTE_ANIMATIONS_ELEMENTS}
            >
              <Typography variant="h5" component="h3" gutterBottom>
                {selectedBook.title}
              </Typography>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="body1" sx={{ mb: 1.5 }}>
                {selectedBook.description}
              </Typography>
              <Typography
                variant="body2"
                component="p"
                sx={{ fontStyle: 'italic' }}
                color="text.secondary"
              >
                {selectedBook.author}
              </Typography>
            </Box>
          ) : (
            <Typography
              variant="body1"
              color="text.secondary"
              data-testid="crud-no-selection"
              className={ROUTE_ANIMATIONS_ELEMENTS}
            >
              {t('anms.examples.crud.text')}{' '}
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
                createEntityAdapter
              </Box>
              .
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}
