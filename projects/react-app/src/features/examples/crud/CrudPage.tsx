import {
  faEdit,
  faPlus,
  faTimes,
  faTrash
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Fab from '@mui/material/Fab';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';
import { useAppDispatch, useAppSelector } from '../../../core/store/hooks';
import {
  deleteBook,
  selectAllBooks,
  selectBookById,
  upsertBook
} from './booksSlice';
import type { Book } from './booksSlice';

let bookIdCounter = 0;

function generateBookId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  bookIdCounter += 1;
  return `book-${Date.now()}-${bookIdCounter}`;
}

function createBlankBook(): Book {
  return {
    id: generateBookId(),
    title: '',
    author: '',
    description: ''
  };
}

export function CrudPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const books = useAppSelector(selectAllBooks);
  const selectedBook = useAppSelector((state) => selectBookById(state, id));
  const { t } = useTranslation();

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<Book>(() => createBlankBook());
  const [touched, setTouched] = useState({ title: false, author: false });
  const [submitted, setSubmitted] = useState(false);

  const titleInvalid = draft.title.trim().length === 0;
  const authorInvalid = draft.author.trim().length === 0;

  const handleSelect = (book: Book) => {
    setIsEditing(false);
    void navigate(`/examples/crud/${book.id}`);
  };

  const handleDeselect = () => {
    setIsEditing(false);
    void navigate('/examples/crud');
  };

  const handleEdit = (book: Book) => {
    setDraft({ ...book });
    setTouched({ title: false, author: false });
    setSubmitted(false);
    setIsEditing(true);
  };

  const handleAddNew = () => {
    setDraft(createBlankBook());
    setTouched({ title: false, author: false });
    setSubmitted(false);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleDelete = (book: Book) => {
    dispatch(deleteBook({ id: book.id }));
    setIsEditing(false);
    void navigate('/examples/crud');
  };

  const handleSave = (event?: FormEvent) => {
    event?.preventDefault();
    setSubmitted(true);
    if (titleInvalid || authorInvalid) {
      return;
    }
    dispatch(upsertBook({ book: draft }));
    setIsEditing(false);
    void navigate(`/examples/crud/${draft.id}`);
  };

  return (
    <Container maxWidth="lg" sx={{ pb: 4 }}>
      <RtlBox>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            textTransform: 'uppercase',
            fontWeight: 400,
            fontSize: '2rem',
            mt: 2,
            mb: 3
          }}
        >
          {t('anms.examples.crud.title')}
        </Typography>

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography
              variant="h5"
              component="h2"
              sx={{ fontWeight: 400, mb: 2 }}
            >
              {t('anms.examples.crud.subtitle1')}
            </Typography>

            {books.map((book) => (
              <Card
                key={book.id}
                className={ROUTE_ANIMATIONS_ELEMENTS}
                onClick={() => handleSelect(book)}
                sx={{
                  mb: 1.5,
                  cursor: 'pointer',
                  '&:hover': { boxShadow: 4 }
                }}
              >
                <CardContent>
                  <Typography
                    variant="h6"
                    component="h3"
                    sx={{ fontWeight: 500, mb: 0.5 }}
                  >
                    {book.title}
                  </Typography>
                  <Typography component="small" variant="body2">
                    {book.author}
                  </Typography>
                </CardContent>
              </Card>
            ))}

            {books.length === 0 && (
              <Typography component="p" sx={{ mb: 2 }}>
                {t('anms.examples.crud.empty')}
              </Typography>
            )}

            {!isEditing && (
              <Box sx={{ mt: 2 }}>
                <Fab
                  color="primary"
                  className={`add ${ROUTE_ANIMATIONS_ELEMENTS}`}
                  aria-label={t('anms.examples.crud.add')}
                  onClick={handleAddNew}
                >
                  <FontAwesomeIcon icon={faPlus} />
                </Fab>
              </Box>
            )}
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
              }}
            >
              <Typography variant="h5" component="h2" sx={{ fontWeight: 400 }}>
                {t('anms.examples.crud.subtitle2')}
              </Typography>

              {selectedBook && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {!isEditing && (
                    <Tooltip
                      title={t('anms.examples.crud.tooltip.edit')}
                      placement="top"
                    >
                      <IconButton
                        color="secondary"
                        aria-label={t('anms.examples.crud.tooltip.edit')}
                        onClick={() => handleEdit(selectedBook)}
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip
                    title={t('anms.examples.crud.tooltip.delete')}
                    placement="top"
                  >
                    <IconButton
                      color="error"
                      aria-label={t('anms.examples.crud.tooltip.delete')}
                      onClick={() => handleDelete(selectedBook)}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip
                    title={t('anms.examples.crud.tooltip.deselect')}
                    placement="top"
                  >
                    <IconButton
                      aria-label={t('anms.examples.crud.tooltip.deselect')}
                      onClick={handleDeselect}
                    >
                      <FontAwesomeIcon icon={faTimes} />
                    </IconButton>
                  </Tooltip>
                </Box>
              )}
            </Box>

            {isEditing ? (
              <Box
                component="form"
                noValidate
                onSubmit={handleSave}
                className={ROUTE_ANIMATIONS_ELEMENTS}
                sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
              >
                <TextField
                  id="book-title-input"
                  label={t('anms.examples.crud.placeholder1')}
                  variant="standard"
                  fullWidth
                  autoFocus
                  value={draft.title}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, title: event.target.value }))
                  }
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, title: true }))
                  }
                  error={(touched.title || submitted) && titleInvalid}
                  helperText={
                    (touched.title || submitted) && titleInvalid
                      ? `${t('anms.examples.crud.placeholder1')} ${t('anms.examples.crud.error')}`
                      : undefined
                  }
                />

                <TextField
                  id="book-author-input"
                  label={t('anms.examples.crud.placeholder2')}
                  variant="standard"
                  fullWidth
                  value={draft.author}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      author: event.target.value
                    }))
                  }
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, author: true }))
                  }
                  error={(touched.author || submitted) && authorInvalid}
                  helperText={
                    (touched.author || submitted) && authorInvalid
                      ? `${t('anms.examples.crud.placeholder2')} ${t('anms.examples.crud.error')}`
                      : undefined
                  }
                />

                <TextField
                  id="book-description-input"
                  label={t('anms.examples.crud.placeholder3')}
                  variant="standard"
                  fullWidth
                  multiline
                  rows={5}
                  value={draft.description}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      description: event.target.value
                    }))
                  }
                />

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    mt: 1
                  }}
                >
                  <Button type="submit" variant="contained" color="primary">
                    {t('anms.examples.crud.save')}
                  </Button>
                  <Button
                    type="button"
                    variant="contained"
                    color="inherit"
                    onClick={handleCancel}
                  >
                    {t('anms.examples.crud.cancel')}
                  </Button>
                </Box>
              </Box>
            ) : selectedBook ? (
              <Box className={ROUTE_ANIMATIONS_ELEMENTS}>
                <Typography
                  variant="h5"
                  component="h3"
                  sx={{ fontWeight: 500, mb: 1 }}
                >
                  {selectedBook.title}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography component="p" sx={{ mb: 2 }}>
                  {selectedBook.description}
                </Typography>
                <Typography component="i" variant="body2">
                  {selectedBook.author}
                </Typography>
              </Box>
            ) : (
              <Typography component="p" className={ROUTE_ANIMATIONS_ELEMENTS}>
                {t('anms.examples.crud.text')} <code>@ngrx/entity</code>.
              </Typography>
            )}
          </Grid>
        </Grid>
      </RtlBox>
    </Container>
  );
}
