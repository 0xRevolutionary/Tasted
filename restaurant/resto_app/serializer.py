from rest_framework import serialisers

def check_authenticated_user(f):
	def wrap():
		
