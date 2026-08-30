import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useRouter, useSearchParams } from "next/navigation";
import BoardSwitcher from "@/components/BoardSwitcher";

jest.mock("next/navigation");

const mockPush = jest.fn();
const mockUseRouter = useRouter as jest.Mock;
const mockUseSearchParams = useSearchParams as jest.Mock;

describe("BoardSwitcher", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue({ push: mockPush });
    mockUseSearchParams.mockReturnValue({ get: jest.fn(() => null) });

    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renders board switcher button", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    render(<BoardSwitcher />);
    const button = screen.getByText("Select Board");
    expect(button).toBeInTheDocument();
  });

  it("opens dropdown on button click", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    render(<BoardSwitcher />);
    const button = screen.getByText("Select Board");

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText("Your Boards")).toBeInTheDocument();
    });
  });

  it("displays boards in dropdown", async () => {
    const boards = [
      { id: "1", title: "Product", owner_id: "user1", description: "", created_at: "", updated_at: "" },
      { id: "2", title: "Marketing", owner_id: "user1", description: "", created_at: "", updated_at: "" },
    ];

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => boards,
    });

    render(<BoardSwitcher />);
    const button = screen.getByText("Select Board");

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText("Product")).toBeInTheDocument();
      expect(screen.getByText("Marketing")).toBeInTheDocument();
    });
  });

  it("navigates to board when selected", async () => {
    const boards = [
      { id: "1", title: "Product", owner_id: "user1", description: "", created_at: "", updated_at: "" },
    ];

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => boards,
    });

    render(<BoardSwitcher />);
    const button = screen.getByText("Select Board");

    fireEvent.click(button);

    await waitFor(() => {
      const productBoard = screen.getByText("Product");
      fireEvent.click(productBoard);
    });

    expect(mockPush).toHaveBeenCalledWith("/?board=1");
  });

  it("shows New Board button", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    render(<BoardSwitcher />);
    const button = screen.getByText("Select Board");

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText("New Board")).toBeInTheDocument();
    });
  });

  it("navigates to new board page on New Board click", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    render(<BoardSwitcher />);
    const button = screen.getByText("Select Board");

    fireEvent.click(button);

    await waitFor(() => {
      const newBoardBtn = screen.getByText("New Board");
      fireEvent.click(newBoardBtn);
    });

    expect(mockPush).toHaveBeenCalledWith("/boards/new");
  });
});
