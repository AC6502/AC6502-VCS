import os, sys, time, termios
path, out = sys.argv[1], sys.argv[2]
fd = os.open(path, os.O_RDONLY | os.O_NOCTTY | os.O_NONBLOCK)
attrs = termios.tcgetattr(fd)
attrs[0] = 0; attrs[1] = 0
attrs[2] = termios.CS8 | termios.CREAD | termios.CLOCAL
attrs[3] = 0
attrs[4] = attrs[5] = termios.B19200
termios.tcsetattr(fd, termios.TCSANOW, attrs)
end = time.time() + float(sys.argv[3]) if len(sys.argv) > 3 else None
with open(out, 'ab', buffering=0) as f:
    while end is None or time.time() < end:
        try:
            b = os.read(fd, 4096)
        except BlockingIOError:
            b = b''
        if b:
            f.write(b)
        else:
            time.sleep(0.005)
