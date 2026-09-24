FROM python:3.12-slim
COPY . .

RUN pip install -r requirements.txt
RUN python3 manage.py makemigrations
#RUN python3 manage.py migrate
CMD ["python3","manage.py","runserver","0.0.0.0:9000"]
