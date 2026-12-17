Imports Avesta_Android_RAT.SN.Avesta.Stores

Public Class restPass
    Private Sub restPass_Load(ByVal sender As Object, ByVal e As EventArgs) Handles Me.Load
        MyBase.Icon = Store.GetIcon("22.ico")
        Me.aPass.HTBTB.ContextMenuStrip = ContextTextView.ContextMenuContextTextView
        Me.Trans.Interval = Store.transparency
        Me.Trans.Enabled = True
    End Sub

    Private Sub Trans_Tick(ByVal sender As Object, ByVal e As EventArgs) Handles Trans.Tick
        If (MyBase.Opacity = 1) Then
            Me.Trans.Enabled = False
        Else
            MyBase.Opacity = MyBase.Opacity + 0.1
        End If
    End Sub
End Class