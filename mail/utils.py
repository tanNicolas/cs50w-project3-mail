from .models import Email, User

ADMIN_MAIL = "admin@cs50.edu"


def send_welcome_mail(user: User):
    if user.username == ADMIN_MAIL:
        return
    admin = User.objects.get(username=ADMIN_MAIL)
    if not admin:
        return
    body = (
        "Welcome to CS50W mail, go on and send mails to another users.\n"
        "I know for sure there's alice@cs50.edu, bob@cs50.edu and charly@cs50.edu.\n"
        "This is CS50W.\n"
        "Enjoy!"
    )
    email = Email(
        user=user,
        sender=admin,
        subject="Welcome",
        body=body,
    )
    email.save()
    email.recipients.add(user)
