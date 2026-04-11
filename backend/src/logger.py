import inspect
import logging
import sys


class AppLogger:
    _instance: 'AppLogger | None' = None
    _logger: logging.Logger

    def __init__(self) -> None:
        logger = logging.getLogger('fpl')
        logger.setLevel(logging.DEBUG)

        if not logger.handlers:
            handler = logging.StreamHandler(sys.stdout)
            handler.setFormatter(logging.Formatter(
                fmt='%(asctime)s [%(levelname)s] %(message)s',
                datefmt='%Y-%m-%d %H:%M:%S',
            ))
            logger.addHandler(handler)

        logger.propagate = False
        self._logger = logger

    @classmethod
    def get(cls) -> 'AppLogger':
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _caller(self) -> str:
        frame = inspect.stack()[3]
        func = frame.function
        cls_name = ''
        local_self = frame[0].f_locals.get('self')
        if local_self is not None and not isinstance(local_self, AppLogger):
            cls_name = type(local_self).__name__ + '.'
        return f'{cls_name}{func}'

    def _log(self, level: str, message: str) -> None:
        caller = self._caller()
        self._logger.log(
            getattr(logging, level),
            '[%s] %s', caller, message,
        )

    def info(self, message: str) -> None:
        self._log('INFO', message)

    def warning(self, message: str) -> None:
        self._log('WARNING', message)

    def error(self, message: str) -> None:
        self._log('ERROR', message)

    def debug(self, message: str) -> None:
        self._log('DEBUG', message)
