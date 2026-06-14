def greet(name: str = "World") -> str:
    return f"Hello, {name}!"


def main() -> None:
    print(greet())
    print(greet("Python"))


if __name__ == "__main__":
    main()
