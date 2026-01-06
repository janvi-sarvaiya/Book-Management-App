import { useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";
import { type Book } from "../api/types";
import Notification from "./Notification";

//mui components
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker"
import dayjs, { Dayjs } from "dayjs";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import { colors } from "@mui/material";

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

export default function BookForm() {
  const queryClient = useQueryClient();

  const bookData: Book = {
    title: "",
    author: "",
    publishYear: "",
    price: 0,
  };

  const [book, setBook] = useState<Book>(bookData);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "warning",
  });

  const addBook = async (book: Book) => {
    const response = await api.post("/book", book);
    return response.data;
  };

  const mutation = useMutation({
    mutationFn: addBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book"] });
      setBook(bookData);

      setNotification({
        open: true,
        message: "Book Added Successfully!",
        severity: "success",
      });
    },

    onError: () => {
      setNotification({
        open: true,
        message: "Failed to Add Book!",
        severity: "error",
      });
    },
  });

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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (book.title && book.author && book.publishYear && book.price) {
      mutation.mutate(book);
    } else {
      setNotification({
        open: true,
        message: "Please Fill All Fields!",
        severity: "warning",
      });
    }
  };

  return (
    <>
      <Box className="flex justify-center item-center text-center">
        <form
          action=""
          onSubmit={handleSubmit}
          className="border-t-10 border-[#1976d2] rounded-xl p-7 mt-6 md:w-md w-90 bg-blue-100 border "
        >
          <Stack spacing={2.5}>
            <Typography variant="h4" sx={{ fontWeight: "bold" }}>
              Add Book
            </Typography>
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
                label="Enter PublishYear"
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
            <Button
              variant="contained"
              type="submit"
              disabled={mutation.isPending}
              sx={{ fontWeight: "bold" }}
            >
              Add Book
            </Button>
          </Stack>
        </form>
      </Box>
      <Notification
        open={notification.open}
        onClose={() => setNotification({ ...notification, open: false })}
        message={notification.message}
        severity={notification.severity}
      />
    </>
  );
}
