FROM python3.12-slim

WORKDIR app/

COPY requirements.txt .

RUN pip install -r requirements.txt

# COPY rest of needed files to container

CMD ["python", "manege.py", "runserver", "0.0.0.0:8000"]
