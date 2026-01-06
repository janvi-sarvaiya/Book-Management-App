import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type SetStateAction,
  type Dispatch,
} from "react";
import api from "../api/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type BookId } from "../api/types";

//mui components
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import TextField from "@mui/material/TextField";
import { styled } from "@mui/material/styles";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import { colors } from "@mui/material";

interface BookEdit {
  book: BookId;
  onClose: () => void;
  notification: Dispatch<
    SetStateAction<{
      open: boolean;
      message: string;
      severity: "success" | "error" | "warning";
    }>
  >;
}

const InputTextField = styled(TextField)({
  margin: "10px 0",
  "& .MuiInputBase-input": {
    height: "12px",
    backgroundColor: "white",
  },
  "& .MuiFormLabel-root": {
    lineHeight: "15px",
    fontSize: "17px",
  },
});

const DatePickerStyled = styled(DatePicker)({
  margin: "10px 0",
  backgroundColor: "white",
  "& .MuiFormLabel-root": {
    fontSize: "16px",
    lineHeight: "15px",
    color: colors.grey[600],
  },
  "& .MuiSvgIcon-root ": {
    height: "20px",
  },
  "& .MuiPickersInputBase-root": {
    height: "45px",
  },
});

export default function BookEditForm({
  book: books,
  onClose,
  notification,
}: BookEdit) {
  const queryClient = useQueryClient();

  const [book, setBook] = useState<BookId>(books);

  const editBook = async (editBookData: BookId) => {
    const response = await api.put(`/book/${editBookData.id}`, editBookData);
    return response.data;
  };

  const editMutation = useMutation({
    mutationFn: editBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book"] });

      if (onClose) {
        onClose();
      }

      notification({
        open: true,
        message: "Update Book Successfully!",
        severity: "success",
      });
    },
  });

  const handleEdit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (book.title && book.author && book.publishYear && book.price) {
      editMutation.mutate(book);
    } else {
      notification({
        open: true,
        message: "Please Fill All Fields!",
        severity: "warning",
      });
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBook((prev) => ({
      ...prev,
      [name]: name === "price" ? +value : value,
    }));
  };

  const handleDateChange = (newvalue: Dayjs | null) => {
    setBook((prev) => ({
      ...prev,
      publishYear: newvalue ? newvalue.toISOString() : "",
    }));
  };

  return (
    <>
      <Dialog open={true} onClose={onClose}>
        <DialogTitle
          sx={{ textAlign: "center", fontWeight: "bold", fontSize: "25px" }}
        >
          Update Book
        </DialogTitle>
        <DialogContent>
          <form
            action=""
            onSubmit={handleEdit}
            className="border-1 border-gray-400 rounded-md p-6 w-sm bg-blue-100"
          >
            <Stack spacing={3}>
              <InputTextField
                label="Enter Book Title"
                name="title"
                variant="outlined"
                value={book.title}
                onChange={handleChange}
              />
              <InputTextField
                label="Enter author name"
                name="author"
                variant="outlined"
                value={book.author}
                onChange={handleChange}
              />
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePickerStyled
                  label="Enter publishYear"
                  name="publishYear"
                  value={dayjs(book.publishYear)}
                  onChange={handleDateChange}
                />
              </LocalizationProvider>
              <InputTextField
                label="Enter Book price"
                name="price"
                type="number"
                variant="outlined"
                value={book.price}
                onChange={handleChange}
              />
            </Stack>
            <DialogActions
              sx={{
                mt: 1,
                display: "flex",
                justifyContent: "center",
                gap: "10px",
                mb: -2,
              }}
            >
              <Button
                variant="contained"
                type="submit"
                sx={{ fontWeight: "bold" }}
              >
                Edit
              </Button>
              <Button
                variant="contained"
                type="submit"
                sx={{ fontWeight: "bold" }}
                onClick={onClose}
              >
                Cancel
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
